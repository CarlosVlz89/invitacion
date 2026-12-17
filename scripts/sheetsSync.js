/**
 * ============================================================================
 * BODA MONTSE & GERARDO (M & G) — SINCRONIZACIÓN BIDIRECCIONAL FASE 3B
 * Google Sheets (Pestaña "Invitados") <-> Cloud Firestore ("invitados") + Resend
 * ============================================================================
 *
 * RUNTIME: Google Apps Script V8 (JavaScript puro, cero librerías externas).
 *
 * ----------------------------------------------------------------------------
 * GUÍA RÁPIDA DE DESPLIEGUE Y SCRIPT PROPERTIES
 * ----------------------------------------------------------------------------
 * 1. En tu Google Sheet maestro (pestaña "Invitados"), abre:
 *    Extensiones -> Apps Script.
 * 2. Pega este archivo completo en `Código.gs` (o `sheetsSync.gs`) y guarda.
 * 3. En Apps Script ve a: Configuración del proyecto (ícono engrane) ->
 *    Propiedades de la secuencia de comandos (Script Properties) y registra:
 *
 *    [OBLIGATORIAS — Cloud Firestore Service Account]
 *    - FIREBASE_PROJECT_ID   : boda-montse-gerardo-2027
 *    - FIREBASE_CLIENT_EMAIL : <client_email del JSON de tu Service Account>
 *    - FIREBASE_PRIVATE_KEY  : <private_key completo, incluyendo BEGIN/END>
 *
 *    [OPCIONALES — Correos de confirmación vía Resend]
 *    - RESEND_API_KEY        : <tu API Key de Resend (re_...)>
 *    - RESEND_FROM_EMAIL     : <remitente verificado, ej. "Montse & Gerardo <rsvp@tudominio.com>">
 *    - NOTIFY_COUPLES_EMAIL  : <correo(s) de los novios separados por coma para recibir avisos>
 *
 *    * Si RESEND_API_KEY o RESEND_FROM_EMAIL no están configuradas, el webhook
 *      actualiza Google Sheets normalmente y omite el envío de correos sin error.
 *
 * 4. Publicar como Web App (Webhook para confirmación en vivo):
 *    - Implementar -> Nueva implementación -> Aplicación web.
 *    - Ejecutar como: "Yo" (tu cuenta dueña del Sheet).
 *    - Quién tiene acceso: "Cualquier persona".
 *    - Copia la URL terminada en `/exec` y cárgala en `.env.local` y en
 *      GitHub Actions Secrets como `VITE_SHEETS_WEBHOOK_URL`.
 * 5. Recarga el Google Sheet para ver el menú personalizado "Boda M & G".
 *
 * ----------------------------------------------------------------------------
 * CONTRATO DE COLUMNAS (Pestaña "Invitados", filas 2..N)
 * ----------------------------------------------------------------------------
 *  1 (A): id_slug                 10 (J): enlacePersonal (FÓRMULA — PROTEGIDA)
 *  2 (B): nombreMostrar           11 (K): estado
 *  3 (C): categoria               12 (L): asistentesConfirmados
 *  4 (D): tier (A | B)            13 (M): nombresAcompanantes (separados por coma)
 *  5 (E): tipoInvitacion          14 (N): restricciones
 *  6 (F): pasesAsignados          15 (O): cancionSugerida
 *  7 (G): telefono                16 (P): fechaRespuesta
 *  8 (H): correo                  17 (Q): observaciones
 *  9 (I): notaPersonal
 * ============================================================================
 */

var SHEET_NAME = 'Invitados';
var FIRESTORE_COLLECTION = 'invitados';
var MEXICO_TIMEZONE = 'America/Mexico_City';
var OAUTH_TOKEN_CACHE_KEY = 'MG_FIRESTORE_ACCESS_TOKEN_V1';
var OAUTH_TOKEN_CACHE_TTL_SECONDS = 3000; // 50 minutos

var SLUG_REGEX = /^[a-z0-9-]+$/;
var EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Índices 1-based de columnas en la pestaña "Invitados"
var COL = {
  ID_SLUG: 1,                // A
  NOMBRE_MOSTRAR: 2,         // B
  CATEGORIA: 3,              // C
  TIER: 4,                   // D
  TIPO_INVITACION: 5,        // E
  PASES_ASIGNADOS: 6,        // F
  TELEFONO: 7,               // G
  CORREO: 8,                 // H
  NOTA_PERSONAL: 9,          // I
  ENLACE_PERSONAL: 10,       // J — FÓRMULA: JAMÁS SOBRESCRIBIR
  ESTADO: 11,                // K
  ASISTENTES_CONFIRMADOS: 12,// L
  NOMBRES_ACOMPANANTES: 13,  // M
  RESTRICCIONES: 14,         // N
  CANCION_SUGERIDA: 15,      // O
  FECHA_RESPUESTA: 16,       // P
  OBSERVACIONES: 17          // Q
};

var TOTAL_SHEET_COLUMNS = 17;

var ROW_BG_CONFIRMED = '#EBF3E8';
var ROW_BG_DECLINED = '#F5EAEA';

var VENUE_NAME = 'Jardín Alma';
var VENUE_ADDRESS = 'Begonias 10, Atlacomulco, 62560 Jiutepec, Mor.';
var VENUE_MAPS_URL =
  'https://maps.google.com/maps?q=Jardin%20Alma&place_id=ChIJRY-hBgDfzYUR0no8n6ZH5EQ';

// ============================================================================
// 1. MENÚ PERSONALIZADO EN GOOGLE SHEETS
// ============================================================================

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Boda M & G')
    .addItem('Subir invitados a Firestore (seguro)', 'syncSheetToFirestore')
    .addItem(
      'Traer confirmaciones desde Firestore',
      'pullConfirmationsFromFirestore',
    )
    .addSeparator()
    .addItem('Probar conexión con Firestore', 'testFirestoreConnection')
    .addToUi();
}

// ============================================================================
// 2. AUTENTICACIÓN OAUTH2 JWT RS256 SIN LIBRERÍAS EXTERNAS
// ============================================================================

function getRequiredScriptProperty_(key) {
  var value = PropertiesService.getScriptProperties().getProperty(key);
  if (!value || String(value).trim().length === 0) {
    throw new Error(
      'Falta la propiedad de script requerida: ' +
        key +
        '. Configúrala en Configuración del proyecto -> Script Properties.',
    );
  }
  return String(value).trim();
}

function getOptionalScriptProperty_(key) {
  var value = PropertiesService.getScriptProperties().getProperty(key);
  return value ? String(value).trim() : '';
}

function base64UrlEncodeString_(input) {
  return Utilities.base64EncodeWebSafe(input, Utilities.Charset.UTF_8).replace(
    /=+$/,
    '',
  );
}

function base64UrlEncodeBytes_(bytes) {
  return Utilities.base64EncodeWebSafe(bytes).replace(/=+$/, '');
}

/**
 * Obtiene un OAuth2 access_token para Cloud Firestore firmando un JWT RS256
 * con el Service Account configurado en Script Properties y cacheándolo 50 min.
 */
function getFirestoreAccessToken() {
  var cache = CacheService.getScriptCache();
  var cachedToken = cache.get(OAUTH_TOKEN_CACHE_KEY);
  if (cachedToken) {
    return cachedToken;
  }

  var clientEmail = getRequiredScriptProperty_('FIREBASE_CLIENT_EMAIL');
  var rawPrivateKey = getRequiredScriptProperty_('FIREBASE_PRIVATE_KEY');
  var privateKey = rawPrivateKey.replace(/\\n/g, '\n');

  var nowSeconds = Math.floor(Date.now() / 1000);
  var header = {
    alg: 'RS256',
    typ: 'JWT',
  };
  var claimSet = {
    iss: clientEmail,
    scope: 'https://www.googleapis.com/auth/datastore',
    aud: 'https://oauth2.googleapis.com/token',
    iat: nowSeconds,
    exp: nowSeconds + 3600,
  };

  var signingInput =
    base64UrlEncodeString_(JSON.stringify(header)) +
    '.' +
    base64UrlEncodeString_(JSON.stringify(claimSet));

  var signatureBytes = Utilities.computeRsaSha256Signature(
    signingInput,
    privateKey,
  );
  var jwtAssertion = signingInput + '.' + base64UrlEncodeBytes_(signatureBytes);

  var response = UrlFetchApp.fetch('https://oauth2.googleapis.com/token', {
    method: 'post',
    contentType: 'application/x-www-form-urlencoded',
    payload: {
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwtAssertion,
    },
    muteHttpExceptions: true,
  });

  var statusCode = response.getResponseCode();
  var bodyText = response.getContentText();
  if (statusCode < 200 || statusCode >= 300) {
    throw new Error(
      'Error autenticando con Google OAuth2 (HTTP ' +
        statusCode +
        '): ' +
        bodyText,
    );
  }

  var tokenPayload = JSON.parse(bodyText);
  if (!tokenPayload.access_token) {
    throw new Error('Google OAuth2 no devolvió access_token.');
  }

  cache.put(
    OAUTH_TOKEN_CACHE_KEY,
    tokenPayload.access_token,
    OAUTH_TOKEN_CACHE_TTL_SECONDS,
  );
  return tokenPayload.access_token;
}

// ============================================================================
// 3. CLIENTE REST DE CLOUD FIRESTORE (v1)
// ============================================================================

function getFirestoreCollectionBaseUrl_() {
  var projectId = getRequiredScriptProperty_('FIREBASE_PROJECT_ID');
  return (
    'https://firestore.googleapis.com/v1/projects/' +
    encodeURIComponent(projectId) +
    '/databases/(default)/documents/' +
    FIRESTORE_COLLECTION
  );
}

function toFirestoreValue_(val) {
  if (val === null || val === undefined) {
    return { nullValue: null };
  }
  if (typeof val === 'boolean') {
    return { booleanValue: val };
  }
  if (typeof val === 'number' && isFinite(val)) {
    if (Math.floor(val) === val) {
      return { integerValue: String(val) };
    }
    return { doubleValue: val };
  }
  if (Array.isArray(val)) {
    var mapped = [];
    for (var i = 0; i < val.length; i += 1) {
      mapped.push(toFirestoreValue_(val[i]));
    }
    return { arrayValue: { values: mapped } };
  }
  return { stringValue: String(val) };
}

function toFirestoreFields_(obj) {
  var fields = {};
  var keys = Object.keys(obj);
  for (var i = 0; i < keys.length; i += 1) {
    var k = keys[i];
    if (obj[k] !== undefined) {
      fields[k] = toFirestoreValue_(obj[k]);
    }
  }
  return fields;
}

function fromFirestoreValue_(typedVal) {
  if (!typedVal || typeof typedVal !== 'object') {
    return null;
  }
  if (typedVal.nullValue !== undefined) {
    return null;
  }
  if (typedVal.stringValue !== undefined) {
    return String(typedVal.stringValue);
  }
  if (typedVal.integerValue !== undefined) {
    return parseInt(typedVal.integerValue, 10);
  }
  if (typedVal.doubleValue !== undefined) {
    return Number(typedVal.doubleValue);
  }
  if (typedVal.booleanValue !== undefined) {
    return Boolean(typedVal.booleanValue);
  }
  if (typedVal.timestampValue !== undefined) {
    return String(typedVal.timestampValue);
  }
  if (typedVal.arrayValue !== undefined) {
    var rawValues = typedVal.arrayValue.values || [];
    var result = [];
    for (var i = 0; i < rawValues.length; i += 1) {
      result.push(fromFirestoreValue_(rawValues[i]));
    }
    return result;
  }
  if (typedVal.mapValue !== undefined) {
    var rawMap = typedVal.mapValue.fields || {};
    var obj = {};
    var keys = Object.keys(rawMap);
    for (var j = 0; j < keys.length; j += 1) {
      obj[keys[j]] = fromFirestoreValue_(rawMap[keys[j]]);
    }
    return obj;
  }
  return null;
}

function decodeFirestoreDocument_(doc) {
  var nameParts = String(doc.name || '').split('/');
  var docId = nameParts[nameParts.length - 1] || '';
  var fields = doc.fields || {};
  var decoded = {};
  var keys = Object.keys(fields);

  for (var i = 0; i < keys.length; i += 1) {
    decoded[keys[i]] = fromFirestoreValue_(fields[keys[i]]);
  }

  var pases =
    typeof decoded.pasesAsignados === 'number' && !isNaN(decoded.pasesAsignados)
      ? Math.max(0, Math.floor(decoded.pasesAsignados))
      : 0;
  var tipo =
    decoded.tipoInvitacion === 'participacion' || pases === 0
      ? 'participacion'
      : 'invitacion';

  var rawNames = Array.isArray(decoded.nombresAcompanantes)
    ? decoded.nombresAcompanantes
    : [];
  var cleanNames = [];
  for (var n = 0; n < rawNames.length; n += 1) {
    var s = String(rawNames[n] || '').trim();
    if (s.length > 0) {
      cleanNames.push(s);
    }
  }

  return {
    id_slug: String(decoded.id_slug || docId).trim(),
    nombreMostrar: String(decoded.nombreMostrar || '').trim(),
    categoria: String(decoded.categoria || 'Amigos').trim(),
    tier: tipo === 'participacion' ? 'B' : decoded.tier === 'A' ? 'A' : 'B',
    tipoInvitacion: tipo,
    pasesAsignados: tipo === 'participacion' ? 0 : pases,
    telefono: String(decoded.telefono || '').trim(),
    correo: String(decoded.correo || '').trim(),
    notaPersonal: String(decoded.notaPersonal || '').trim(),
    estado: String(
      decoded.estado || (tipo === 'participacion' ? 'Participación' : 'Pendiente'),
    ).trim(),
    asistentesConfirmados:
      typeof decoded.asistentesConfirmados === 'number' &&
      !isNaN(decoded.asistentesConfirmados)
        ? Math.max(0, Math.floor(decoded.asistentesConfirmados))
        : 0,
    nombresAcompanantes: cleanNames,
    restricciones: String(decoded.restricciones || '').trim(),
    cancionSugerida: String(decoded.cancionSugerida || '').trim(),
    fechaRespuesta: decoded.fechaRespuesta
      ? String(decoded.fechaRespuesta).trim()
      : null,
  };
}

/**
 * Lista todos los documentos de `invitados` en Firestore paginando con pageToken.
 * Devuelve un diccionario `{ [id_slug]: Guest }`.
 */
function listAllFirestoreInvitados_(token) {
  var baseUrl = getFirestoreCollectionBaseUrl_();
  var docsBySlug = {};
  var pageToken = '';

  do {
    var url = baseUrl + '?pageSize=200';
    if (pageToken) {
      url += '&pageToken=' + encodeURIComponent(pageToken);
    }

    var response = UrlFetchApp.fetch(url, {
      method: 'get',
      headers: { Authorization: 'Bearer ' + token },
      muteHttpExceptions: true,
    });

    var statusCode = response.getResponseCode();
    var bodyText = response.getContentText();
    if (statusCode < 200 || statusCode >= 300) {
      throw new Error(
        'Error al listar Firestore (HTTP ' + statusCode + '): ' + bodyText,
      );
    }

    var parsed = JSON.parse(bodyText);
    var documents = parsed.documents || [];
    for (var i = 0; i < documents.length; i += 1) {
      var guest = decodeFirestoreDocument_(documents[i]);
      if (guest.id_slug) {
        docsBySlug[guest.id_slug] = guest;
      }
    }

    pageToken = parsed.nextPageToken || '';
  } while (pageToken);

  return docsBySlug;
}

/**
 * Obtiene un único documento autoritativo desde Firestore (`invitados/{slug}`).
 */
function getFirestoreInvitado_(slug, token) {
  var url = getFirestoreCollectionBaseUrl_() + '/' + encodeURIComponent(slug);
  var response = UrlFetchApp.fetch(url, {
    method: 'get',
    headers: { Authorization: 'Bearer ' + token },
    muteHttpExceptions: true,
  });

  var statusCode = response.getResponseCode();
  if (statusCode === 404) {
    return null;
  }

  var bodyText = response.getContentText();
  if (statusCode < 200 || statusCode >= 300) {
    throw new Error(
      'Error al leer invitado "' +
        slug +
        '" en Firestore (HTTP ' +
        statusCode +
        '): ' +
        bodyText,
    );
  }

  return decodeFirestoreDocument_(JSON.parse(bodyText));
}

/**
 * Crea o actualiza un documento en Firestore. Si `maskFields` viene informado,
 * restringe estrictamente la mutación mediante `updateMask.fieldPaths`.
 */
function patchFirestoreInvitado_(slug, payloadObj, maskFields, token) {
  var url = getFirestoreCollectionBaseUrl_() + '/' + encodeURIComponent(slug);

  if (Array.isArray(maskFields) && maskFields.length > 0) {
    var maskParams = [];
    for (var i = 0; i < maskFields.length; i += 1) {
      maskParams.push(
        'updateMask.fieldPaths=' + encodeURIComponent(maskFields[i]),
      );
    }
    url += '?' + maskParams.join('&');
  }

  var response = UrlFetchApp.fetch(url, {
    method: 'patch',
    contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + token },
    payload: JSON.stringify({ fields: toFirestoreFields_(payloadObj) }),
    muteHttpExceptions: true,
  });

  var statusCode = response.getResponseCode();
  if (statusCode < 200 || statusCode >= 300) {
    throw new Error(
      'Error escribiendo "' +
        slug +
        '" en Firestore (HTTP ' +
        statusCode +
        '): ' +
        response.getContentText(),
    );
  }
}

// ============================================================================
// 4. UTILIDADES DEL SHEET (CON PROTECCIÓN ESTRICTA DE COLUMNA J)
// ============================================================================

function getInvitadosSheet_() {
  var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (!sheet) {
    throw new Error(
      'No se encontró la pestaña "' +
        SHEET_NAME +
        '" en este libro de Google Sheets.',
    );
  }
  return sheet;
}

function formatFechaRespuestaMexico_(isoString) {
  if (!isoString) {
    return '';
  }
  var date = new Date(isoString);
  if (isNaN(date.getTime())) {
    return String(isoString);
  }
  return Utilities.formatDate(date, MEXICO_TIMEZONE, 'dd/MM/yyyy HH:mm');
}

/**
 * Actualiza únicamente las columnas de respuesta de una fila (H opcional + K..P)
 * y aplica sombreado sutil. JAMÁS toca la columna J (`enlacePersonal`).
 */
function applyGuestConfirmationToRow_(sheet, rowNumber, guest) {
  if (rowNumber < 2) {
    return;
  }

  // Columna H (8): actualizar correo solo si Firestore trae un correo no vacío
  if (guest.correo && guest.correo.length > 0) {
    sheet.getRange(rowNumber, COL.CORREO).setValue(guest.correo);
  }

  // Columnas K..P (11..16): escritura atómica sin tocar jamás la columna J (10)
  var responseRowValues = [
    [
      guest.estado,
      guest.asistentesConfirmados,
      (guest.nombresAcompanantes || []).join(', '),
      guest.restricciones || '',
      guest.cancionSugerida || '',
      formatFechaRespuestaMexico_(guest.fechaRespuesta),
    ],
  ];
  sheet
    .getRange(rowNumber, COL.ESTADO, 1, 6)
    .setValues(responseRowValues);

  // Color de fondo sutil sobre la fila (setBackground no altera fórmulas de columna J)
  if (guest.estado === 'Confirmado') {
    sheet
      .getRange(rowNumber, 1, 1, TOTAL_SHEET_COLUMNS)
      .setBackground(ROW_BG_CONFIRMED);
  } else if (guest.estado === 'Declinado') {
    sheet
      .getRange(rowNumber, 1, 1, TOTAL_SHEET_COLUMNS)
      .setBackground(ROW_BG_DECLINED);
  }
}

function parseAndValidateSheetRow_(rowValues, rowNumber) {
  var rawSlug = String(rowValues[COL.ID_SLUG - 1] || '')
    .trim()
    .toLowerCase();
  var nombreMostrar = String(rowValues[COL.NOMBRE_MOSTRAR - 1] || '').trim();

  // Ignorar filas completamente vacías (sin slug ni nombre)
  if (rawSlug.length === 0 && nombreMostrar.length === 0) {
    return { empty: true };
  }

  var errors = [];
  if (!rawSlug || !SLUG_REGEX.test(rawSlug)) {
    errors.push(
      'Fila ' +
        rowNumber +
        ': id_slug inválido ("' +
        rawSlug +
        '"). Usa solo minúsculas, números y guiones.',
    );
  }
  if (!nombreMostrar) {
    errors.push('Fila ' + rowNumber + ': falta nombreMostrar.');
  }

  var rawCategoria = String(rowValues[COL.CATEGORIA - 1] || '').trim();
  var categoria =
    rawCategoria === 'Familia' ||
    rawCategoria === 'Amigos' ||
    rawCategoria === 'Participación'
      ? rawCategoria
      : 'Amigos';

  var rawTier = String(rowValues[COL.TIER - 1] || '')
    .trim()
    .toUpperCase();
  if (rawTier !== 'A' && rawTier !== 'B') {
    errors.push(
      'Fila ' +
        rowNumber +
        ' (' +
        rawSlug +
        '): tier debe ser "A" o "B" (valor actual: "' +
        rawTier +
        '").',
    );
  }

  var rawTipo = String(rowValues[COL.TIPO_INVITACION - 1] || '')
    .trim()
    .toLowerCase();
  if (rawTipo !== 'invitacion' && rawTipo !== 'participacion') {
    errors.push(
      'Fila ' +
        rowNumber +
        ' (' +
        rawSlug +
        '): tipoInvitacion debe ser "invitacion" o "participacion" (valor actual: "' +
        rawTipo +
        '").',
    );
  }

  var rawPases = rowValues[COL.PASES_ASIGNADOS - 1];
  var parsedPases =
    rawPases === '' || rawPases === null || rawPases === undefined
      ? NaN
      : Number(rawPases);
  var isIntPases =
    typeof parsedPases === 'number' &&
    isFinite(parsedPases) &&
    Math.floor(parsedPases) === parsedPases &&
    parsedPases >= 0;

  if (!isIntPases) {
    errors.push(
      'Fila ' +
        rowNumber +
        ' (' +
        rawSlug +
        '): pasesAsignados debe ser un entero >= 0.',
    );
  } else if (rawTipo === 'invitacion' && parsedPases < 1) {
    errors.push(
      'Fila ' +
        rowNumber +
        ' (' +
        rawSlug +
        '): tipoInvitacion "invitacion" requiere pasesAsignados >= 1.',
    );
  }

  if (errors.length > 0) {
    return { empty: false, errors: errors };
  }

  var effectivePases = rawTipo === 'participacion' ? 0 : parsedPases;
  // Blindaje: una Participación siempre se guarda como Tier B
  var effectiveTier = rawTipo === 'participacion' ? 'B' : rawTier;

  return {
    empty: false,
    errors: [],
    record: {
      rowNumber: rowNumber,
      id_slug: rawSlug,
      nombreMostrar: nombreMostrar,
      categoria: rawTipo === 'participacion' ? 'Participación' : categoria,
      tier: effectiveTier,
      tipoInvitacion: rawTipo,
      pasesAsignados: effectivePases,
      telefono: String(rowValues[COL.TELEFONO - 1] || '').trim(),
      correo: String(rowValues[COL.CORREO - 1] || '').trim(),
      notaPersonal: String(rowValues[COL.NOTA_PERSONAL - 1] || '').trim(),
    },
  };
}

// ============================================================================
// 5. ACCIÓN DE MENÚ 1: EMPUJE SEGURO SHEET -> FIRESTORE
// ============================================================================

function syncSheetToFirestore() {
  var ui = SpreadsheetApp.getUi();
  try {
    var sheet = getInvitadosSheet_();
    var lastRow = sheet.getLastRow();
    if (lastRow < 2) {
      ui.alert(
        'Boda M & G',
        'La pestaña "' + SHEET_NAME + '" no contiene filas de invitados.',
        ui.ButtonSet.OK,
      );
      return;
    }

    var values = sheet
      .getRange(2, 1, lastRow - 1, TOTAL_SHEET_COLUMNS)
      .getValues();

    var validRecords = [];
    var validationErrors = [];
    var seenSlugs = {};
    var duplicateSlugs = [];

    for (var i = 0; i < values.length; i += 1) {
      var rowNumber = i + 2;
      var parsed = parseAndValidateSheetRow_(values[i], rowNumber);
      if (parsed.empty) {
        continue;
      }
      if (parsed.errors && parsed.errors.length > 0) {
        for (var e = 0; e < parsed.errors.length; e += 1) {
          validationErrors.push(parsed.errors[e]);
        }
        continue;
      }

      var slug = parsed.record.id_slug;
      if (seenSlugs[slug]) {
        duplicateSlugs.push(
          '"' + slug + '" (filas ' + seenSlugs[slug] + ' y ' + rowNumber + ')',
        );
      } else {
        seenSlugs[slug] = rowNumber;
        validRecords.push(parsed.record);
      }
    }

    // Bloqueo preventivo ante slugs duplicados antes de escribir en Firestore
    if (duplicateSlugs.length > 0) {
      ui.alert(
        'Sincronización detenida — Slugs duplicados',
        'Corrige los siguientes id_slug duplicados antes de subir a Firestore:\n\n• ' +
          duplicateSlugs.join('\n• '),
        ui.ButtonSet.OK,
      );
      return;
    }

    if (validRecords.length === 0) {
      var noValidMsg =
        validationErrors.length > 0
          ? 'No hubo filas válidas para subir.\n\nErrores detectados:\n• ' +
            validationErrors.slice(0, 10).join('\n• ')
          : 'No se encontraron invitados para sincronizar.';
      ui.alert('Boda M & G', noValidMsg, ui.ButtonSet.OK);
      return;
    }

    var token = getFirestoreAccessToken();
    var existingDocs = listAllFirestoreInvitados_(token);

    var createdCount = 0;
    var updatedCount = 0;
    var writeErrors = [];

    for (var r = 0; r < validRecords.length; r += 1) {
      var item = validRecords[r];
      try {
        var existing = existingDocs[item.id_slug];
        if (!existing) {
          // Documento nuevo: creación completa inicializando campos RSVP
          var newDocPayload = {
            id_slug: item.id_slug,
            nombreMostrar: item.nombreMostrar,
            categoria: item.categoria,
            tier: item.tier,
            tipoInvitacion: item.tipoInvitacion,
            pasesAsignados: item.pasesAsignados,
            notaPersonal: item.notaPersonal,
            telefono: item.telefono,
            correo: item.correo,
            estado:
              item.tipoInvitacion === 'participacion'
                ? 'Participación'
                : 'Pendiente',
            asistentesConfirmados: 0,
            nombresAcompanantes: [],
            restricciones: '',
            cancionSugerida: '',
            fechaRespuesta: null,
          };

          patchFirestoreInvitado_(item.id_slug, newDocPayload, null, token);
          createdCount += 1;
        } else {
          // Documento existente: PATCH estrictamente limitado por updateMask a
          // metadatos administrativos — JAMÁS pisa confirmaciones/respuestas RSVP
          var adminPayload = {
            id_slug: item.id_slug,
            nombreMostrar: item.nombreMostrar,
            categoria: item.categoria,
            tier: item.tier,
            tipoInvitacion: item.tipoInvitacion,
            pasesAsignados: item.pasesAsignados,
            notaPersonal: item.notaPersonal,
            telefono: item.telefono,
          };
          var maskFields = [
            'id_slug',
            'nombreMostrar',
            'categoria',
            'tier',
            'tipoInvitacion',
            'pasesAsignados',
            'notaPersonal',
            'telefono',
          ];

          // Solo rellenar `correo` si en Firestore está vacío
          if (!existing.correo && item.correo) {
            adminPayload.correo = item.correo;
            maskFields.push('correo');
          }

          patchFirestoreInvitado_(item.id_slug, adminPayload, maskFields, token);
          updatedCount += 1;
        }
      } catch (writeErr) {
        writeErrors.push(
          item.id_slug + ': ' + (writeErr && writeErr.message ? writeErr.message : String(writeErr)),
        );
      }
    }

    var allErrors = validationErrors.concat(writeErrors);
    var summary =
      'Sincronización Sheet -> Firestore completada.\n\n' +
      '• Creados en Firestore: ' +
      createdCount +
      '\n• Actualizados (solo metadatos, RSVP protegido): ' +
      updatedCount +
      '\n• Errores / filas omitidas: ' +
      allErrors.length;

    if (allErrors.length > 0) {
      summary += '\n\nDetalle (primeros 10):\n• ' + allErrors.slice(0, 10).join('\n• ');
    }

    ui.alert('Boda M & G', summary, ui.ButtonSet.OK);
  } catch (err) {
    ui.alert(
      'Error en sincronización',
      err && err.message ? err.message : String(err),
      ui.ButtonSet.OK,
    );
  }
}

// ============================================================================
// 6. ACCIÓN DE MENÚ 2: RESPALDO MANUAL FIRESTORE -> SHEET
// ============================================================================

function pullConfirmationsFromFirestore() {
  var ui = SpreadsheetApp.getUi();
  try {
    var sheet = getInvitadosSheet_();
    var lastRow = sheet.getLastRow();
    if (lastRow < 2) {
      ui.alert(
        'Boda M & G',
        'La pestaña "' + SHEET_NAME + '" no contiene filas de invitados.',
        ui.ButtonSet.OK,
      );
      return;
    }

    var token = getFirestoreAccessToken();
    var docsBySlug = listAllFirestoreInvitados_(token);

    var slugColumnValues = sheet
      .getRange(2, COL.ID_SLUG, lastRow - 1, 1)
      .getValues();

    var updatedRows = 0;
    var confirmedRows = 0;
    var declinedRows = 0;

    for (var i = 0; i < slugColumnValues.length; i += 1) {
      var slug = String(slugColumnValues[i][0] || '')
        .trim()
        .toLowerCase();
      if (!slug || !docsBySlug[slug]) {
        continue;
      }

      var guest = docsBySlug[slug];
      var rowNumber = i + 2;
      applyGuestConfirmationToRow_(sheet, rowNumber, guest);
      updatedRows += 1;

      if (guest.estado === 'Confirmado') {
        confirmedRows += 1;
      } else if (guest.estado === 'Declinado') {
        declinedRows += 1;
      }
    }

    SpreadsheetApp.flush();

    ui.alert(
      'Boda M & G',
      'Actualización Firestore -> Sheet completada (columna J intacta).\n\n' +
        '• Filas sincronizadas: ' +
        updatedRows +
        '\n• Confirmados: ' +
        confirmedRows +
        '\n• Declinados: ' +
        declinedRows,
      ui.ButtonSet.OK,
    );
  } catch (err) {
    ui.alert(
      'Error al traer confirmaciones',
      err && err.message ? err.message : String(err),
      ui.ButtonSet.OK,
    );
  }
}

// ============================================================================
// 7. ACCIÓN DE MENÚ 3: PROBAR CONEXIÓN CON FIRESTORE
// ============================================================================

function testFirestoreConnection() {
  var ui = SpreadsheetApp.getUi();
  try {
    var projectId = getRequiredScriptProperty_('FIREBASE_PROJECT_ID');
    var token = getFirestoreAccessToken();
    var docsBySlug = listAllFirestoreInvitados_(token);
    var totalDocs = Object.keys(docsBySlug).length;

    var resendConfigured = Boolean(
      getOptionalScriptProperty_('RESEND_API_KEY') &&
        getOptionalScriptProperty_('RESEND_FROM_EMAIL'),
    );

    ui.alert(
      'Conexión exitosa — Boda M & G',
      'Conectado correctamente a Cloud Firestore.\n\n' +
        '• Proyecto: ' +
        projectId +
        '\n• Documentos en colección "' +
        FIRESTORE_COLLECTION +
        '": ' +
        totalDocs +
        '\n• Correos Resend: ' +
        (resendConfigured ? 'Configurados y activos' : 'No configurados (opcional)'),
      ui.ButtonSet.OK,
    );
  } catch (err) {
    ui.alert(
      'Error de conexión con Firestore',
      err && err.message ? err.message : String(err),
      ui.ButtonSet.OK,
    );
  }
}

// ============================================================================
// 8. WEBHOOK EN VIVO doPost(e): VERIFICACIÓN AUTORITATIVA + SHEET + RESEND
// ============================================================================

function jsonResponse_(payloadObj) {
  return ContentService.createTextOutput(JSON.stringify(payloadObj)).setMimeType(
    ContentService.MimeType.JSON,
  );
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({ ok: false, error: 'empty_body' });
    }

    var requestBody;
    try {
      requestBody = JSON.parse(e.postData.contents);
    } catch (_parseErr) {
      return jsonResponse_({ ok: false, error: 'invalid_json' });
    }

    var slug = String((requestBody && requestBody.slug) || '')
      .trim()
      .toLowerCase();
    if (!slug || slug.length > 80 || !SLUG_REGEX.test(slug)) {
      return jsonResponse_({ ok: false, error: 'invalid_slug' });
    }

    // Lectura autoritativa directa desde Firestore (jamás confiar en campos no verificados del POST)
    var token = getFirestoreAccessToken();
    var authoritativeGuest = getFirestoreInvitado_(slug, token);
    if (!authoritativeGuest) {
      return jsonResponse_({ ok: false, error: 'guest_not_found' });
    }

    // Bloqueo de concurrencia para evitar colisiones si dos invitados confirman a la vez
    var lock = LockService.getScriptLock();
    var lockAcquired = false;
    var sheetUpdated = false;

    try {
      lock.waitLock(10000);
      lockAcquired = true;

      var sheet = getInvitadosSheet_();
      var lastRow = sheet.getLastRow();
      if (lastRow >= 2) {
        var slugs = sheet
          .getRange(2, COL.ID_SLUG, lastRow - 1, 1)
          .getValues();
        for (var i = 0; i < slugs.length; i += 1) {
          var rowSlug = String(slugs[i][0] || '')
            .trim()
            .toLowerCase();
          if (rowSlug === slug) {
            applyGuestConfirmationToRow_(sheet, i + 2, authoritativeGuest);
            SpreadsheetApp.flush();
            sheetUpdated = true;
            break;
          }
        }
      }
    } finally {
      if (lockAcquired) {
        lock.releaseLock();
      }
    }

    // Notificaciones por correo vía Resend (opcionales; nunca fallan el webhook)
    try {
      sendOptionalResendNotifications_(authoritativeGuest);
    } catch (mailErr) {
      Logger.log(
        'Aviso Resend omitido por error: ' +
          (mailErr && mailErr.message ? mailErr.message : String(mailErr)),
      );
    }

    return jsonResponse_({
      ok: true,
      slug: authoritativeGuest.id_slug,
      estado: authoritativeGuest.estado,
      sheetUpdated: sheetUpdated,
    });
  } catch (err) {
    Logger.log(
      'Error en doPost: ' + (err && err.message ? err.message : String(err)),
    );
    return jsonResponse_({ ok: false, error: 'internal_error' });
  }
}

// ============================================================================
// 9. PLANTILLAS HTML EDITORIALES Y ENVÍO OPCIONAL CON RESEND (AISLADO POR TIER)
// ============================================================================

function escapeHtml_(rawText) {
  return String(rawText || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sendResendEmail_(apiKey, fromEmail, toRecipients, subject, htmlBody) {
  var response = UrlFetchApp.fetch('https://api.resend.com/emails', {
    method: 'post',
    contentType: 'application/json',
    headers: {
      Authorization: 'Bearer ' + apiKey,
    },
    payload: JSON.stringify({
      from: fromEmail,
      to: toRecipients,
      subject: subject,
      html: htmlBody,
    }),
    muteHttpExceptions: true,
  });

  var code = response.getResponseCode();
  if (code < 200 || code >= 300) {
    throw new Error(
      'Resend respondió HTTP ' + code + ': ' + response.getContentText(),
    );
  }
}

/**
 * Construye el correo HTML editorial para el invitado respetando estrictamente
 * el aislamiento Tier A vs Tier B (Zero Information Leak).
 */
function buildGuestConfirmationEmailHtml_(guest) {
  var safeName = escapeHtml_(guest.nombreMostrar);
  var isConfirmed = guest.estado === 'Confirmado';

  // Aislamiento estricto: si tier !== 'A', JAMÁS mencionar Viernes 16 ni Ceremonia Civil
  var scheduleHtml =
    guest.tier === 'A'
      ? '<p style="margin:0 0 8px 0;color:#2D231E;font-size:15px;line-height:1.6;">' +
        '<strong>Viernes 16 de Julio, 2027 · 18:00 hrs</strong><br />' +
        '<span style="color:#5C4D44;">Ceremonia Civil</span></p>' +
        '<p style="margin:0;color:#2D231E;font-size:15px;line-height:1.6;">' +
        '<strong>Sábado 17 de Julio, 2027 · 13:30 hrs</strong><br />' +
        '<span style="color:#5C4D44;">Ceremonia Religiosa y Recepción</span></p>'
      : '<p style="margin:0;color:#2D231E;font-size:15px;line-height:1.6;">' +
        '<strong>Sábado 17 de Julio, 2027 · 13:30 hrs</strong><br />' +
        '<span style="color:#5C4D44;">Ceremonia Religiosa y Recepción</span></p>';

  var detailsSectionHtml = '';
  if (isConfirmed) {
    var attendeesList =
      guest.nombresAcompanantes && guest.nombresAcompanantes.length > 0
        ? escapeHtml_(guest.nombresAcompanantes.join(', '))
        : safeName;
    var dietaryCopy = guest.restricciones
      ? escapeHtml_(guest.restricciones)
      : 'Ninguna';
    var songRowHtml = guest.cancionSugerida
      ? '<tr><td style="padding:8px 0;border-top:1px solid #D8CEBC;color:#5C4D44;font-size:12px;text-transform:uppercase;letter-spacing:1.5px;">Canción sugerida</td>' +
        '<td style="padding:8px 0;border-top:1px solid #D8CEBC;color:#2D231E;font-size:14px;text-align:right;">' +
        escapeHtml_(guest.cancionSugerida) +
        '</td></tr>'
      : '';

    detailsSectionHtml =
      '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:24px 0;border-top:1px solid #D8CEBC;border-bottom:1px solid #D8CEBC;">' +
      '<tr><td style="padding:10px 0;color:#5C4D44;font-size:12px;text-transform:uppercase;letter-spacing:1.5px;">Pases confirmados</td>' +
      '<td style="padding:10px 0;color:#3C4224;font-size:14px;font-weight:600;text-align:right;">' +
      guest.asistentesConfirmados +
      ' de ' +
      guest.pasesAsignados +
      '</td></tr>' +
      '<tr><td style="padding:10px 0;border-top:1px solid #D8CEBC;color:#5C4D44;font-size:12px;text-transform:uppercase;letter-spacing:1.5px;">Asistentes</td>' +
      '<td style="padding:10px 0;border-top:1px solid #D8CEBC;color:#2D231E;font-size:14px;text-align:right;">' +
      attendeesList +
      '</td></tr>' +
      '<tr><td style="padding:10px 0;border-top:1px solid #D8CEBC;color:#5C4D44;font-size:12px;text-transform:uppercase;letter-spacing:1.5px;">Restricciones</td>' +
      '<td style="padding:10px 0;border-top:1px solid #D8CEBC;color:#2D231E;font-size:14px;text-align:right;">' +
      dietaryCopy +
      '</td></tr>' +
      songRowHtml +
      '</table>' +
      '<div style="background-color:#FAF7F1;border:1px solid #D8CEBC;padding:18px 20px;margin:20px 0;text-align:center;">' +
      '<p style="margin:0 0 10px 0;color:#3C4224;font-size:11px;text-transform:uppercase;letter-spacing:2px;font-weight:600;">Fecha y Ubicación</p>' +
      scheduleHtml +
      '<p style="margin:14px 0 4px 0;color:#2D231E;font-size:15px;font-weight:600;">' +
      escapeHtml_(VENUE_NAME) +
      '</p>' +
      '<p style="margin:0 0 12px 0;color:#5C4D44;font-size:13px;">' +
      escapeHtml_(VENUE_ADDRESS) +
      '</p>' +
      '<a href="' +
      VENUE_MAPS_URL +
      '" style="color:#4F141C;font-size:12px;text-transform:uppercase;letter-spacing:2px;text-decoration:none;border-bottom:1px solid #4F141C;padding-bottom:2px;">Ver en Google Maps</a>' +
      '</div>';
  } else {
    detailsSectionHtml =
      '<p style="margin:20px 0;color:#5C4D44;font-size:15px;line-height:1.7;text-align:center;">' +
      'Agradecemos mucho que nos hayas avisado. Aunque los extrañaremos en esta celebración, valoramos de corazón su cariño y buenos deseos.' +
      '</p>';
  }

  var headline = isConfirmed
    ? '¡Gracias por confirmar tu asistencia!'
    : 'Hemos recibido tu respuesta';

  return (
    '<!doctype html><html lang="es"><body style="margin:0;padding:0;background-color:#F2ECE1;font-family:Georgia,serif;color:#2D231E;">' +
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F2ECE1;padding:32px 16px;">' +
    '<tr><td align="center">' +
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#FAF7F1;border:1px solid #D8CEBC;">' +
    '<tr><td style="background-color:#4F141C;padding:28px 24px;text-align:center;">' +
    '<p style="margin:0;color:#E6D2A2;font-size:13px;letter-spacing:4px;text-transform:uppercase;">M &amp; G</p>' +
    '<h1 style="margin:10px 0 0 0;color:#F2ECE1;font-size:28px;font-weight:400;letter-spacing:1px;">Montse &amp; Gerardo</h1>' +
    '</td></tr>' +
    '<tr><td style="padding:32px 28px;">' +
    '<p style="margin:0 0 6px 0;color:#3C4224;font-size:11px;text-transform:uppercase;letter-spacing:2.5px;text-align:center;">Confirmación RSVP</p>' +
    '<h2 style="margin:0 0 14px 0;color:#2D231E;font-size:22px;font-weight:400;text-align:center;">' +
    headline +
    '</h2>' +
    '<p style="margin:0;color:#5C4D44;font-size:15px;line-height:1.6;text-align:center;">' +
    'Hola <strong>' +
    safeName +
    '</strong>, hemos registrado tu respuesta para nuestra boda.' +
    '</p>' +
    detailsSectionHtml +
    '<p style="margin:24px 0 0 0;color:#5C4D44;font-size:13px;text-align:center;font-style:italic;">' +
    'Con todo nuestro cariño,<br />Montse &amp; Gerardo' +
    '</p>' +
    '</td></tr></table></td></tr></table></body></html>'
  );
}

function buildCouplesAlertEmailHtml_(guest) {
  var safeName = escapeHtml_(guest.nombreMostrar);
  var attendees =
    guest.nombresAcompanantes && guest.nombresAcompanantes.length > 0
      ? escapeHtml_(guest.nombresAcompanantes.join(', '))
      : '—';
  var dietary = guest.restricciones ? escapeHtml_(guest.restricciones) : 'Ninguna';
  var song = guest.cancionSugerida ? escapeHtml_(guest.cancionSugerida) : '—';
  var email = guest.correo ? escapeHtml_(guest.correo) : '—';
  var fecha = escapeHtml_(formatFechaRespuestaMexico_(guest.fechaRespuesta));

  return (
    '<!doctype html><html lang="es"><body style="margin:0;padding:24px;background-color:#F2ECE1;font-family:Arial,sans-serif;color:#2D231E;">' +
    '<div style="max-width:520px;margin:0 auto;background:#FAF7F1;border:1px solid #D8CEBC;padding:24px;">' +
    '<p style="margin:0 0 6px 0;color:#4F141C;font-size:11px;letter-spacing:2px;text-transform:uppercase;font-weight:bold;">Nuevo RSVP · Montse &amp; Gerardo</p>' +
    '<h2 style="margin:0 0 16px 0;font-size:20px;color:#2D231E;">' +
    safeName +
    ' — ' +
    escapeHtml_(guest.estado) +
    '</h2>' +
    '<ul style="margin:0;padding-left:18px;font-size:14px;line-height:1.7;color:#2D231E;">' +
    '<li><strong>Slug:</strong> ' +
    escapeHtml_(guest.id_slug) +
    '</li>' +
    '<li><strong>Tier:</strong> ' +
    escapeHtml_(guest.tier) +
    '</li>' +
    '<li><strong>Pases confirmados:</strong> ' +
    guest.asistentesConfirmados +
    ' de ' +
    guest.pasesAsignados +
    '</li>' +
    '<li><strong>Asistentes:</strong> ' +
    attendees +
    '</li>' +
    '<li><strong>Restricciones:</strong> ' +
    dietary +
    '</li>' +
    '<li><strong>Canción sugerida:</strong> ' +
    song +
    '</li>' +
    '<li><strong>Correo:</strong> ' +
    email +
    '</li>' +
    '<li><strong>Fecha:</strong> ' +
    fecha +
    '</li>' +
    '</ul></div></body></html>'
  );
}

function sendOptionalResendNotifications_(guest) {
  var apiKey = getOptionalScriptProperty_('RESEND_API_KEY');
  var fromEmail = getOptionalScriptProperty_('RESEND_FROM_EMAIL');
  if (!apiKey || !fromEmail) {
    return;
  }

  if (guest.estado !== 'Confirmado' && guest.estado !== 'Declinado') {
    return;
  }

  // 1. Correo de confirmación al invitado (si registró un correo válido)
  if (guest.correo && EMAIL_REGEX.test(guest.correo)) {
    var guestSubject =
      guest.estado === 'Confirmado'
        ? 'Confirmación recibida — Boda Montse & Gerardo'
        : 'Respuesta registrada — Boda Montse & Gerardo';
    var guestHtml = buildGuestConfirmationEmailHtml_(guest);
    sendResendEmail_(apiKey, fromEmail, [guest.correo], guestSubject, guestHtml);
  }

  // 2. Aviso breve a los novios (si NOTIFY_COUPLES_EMAIL está configurado)
  var rawCouplesEmails = getOptionalScriptProperty_('NOTIFY_COUPLES_EMAIL');
  if (rawCouplesEmails) {
    var recipients = rawCouplesEmails
      .split(',')
      .map(function (entry) {
        return entry.trim();
      })
      .filter(function (entry) {
        return EMAIL_REGEX.test(entry);
      });

    if (recipients.length > 0) {
      var coupleSubject =
        '[RSVP ' +
        guest.estado +
        '] ' +
        guest.nombreMostrar +
        ' (' +
        guest.asistentesConfirmados +
        '/' +
        guest.pasesAsignados +
        ')';
      var coupleHtml = buildCouplesAlertEmailHtml_(guest);
      sendResendEmail_(apiKey, fromEmail, recipients, coupleSubject, coupleHtml);
    }
  }
}
