import { getFirestoreDb, isFirebaseConfigured } from '../config/firebase';
import { GENERIC_GUEST_SLUG, mockGuests } from '../data/mockGuests';
import {
  createRsvpResponseSchema,
  Guest,
  GuestCategoria,
  GuestEstado,
  RsvpFirestoreUpdate,
  RsvpResponseEstado,
  RsvpSubmissionInput,
  TierType,
  TipoInvitacion,
} from '../types/rsvp';
import { sanitizeMultilineText, sanitizeText } from '../utils/sanitize';
import { buildRsvpWhatsAppUrl } from './whatsappService';

const INVITADOS_COLLECTION = 'invitados';
const DEV_RSVP_STORAGE_PREFIX = 'gm_rsvp_dev_v3_';
const DEV_SIMULATED_DELAY_MS = 250;

export interface RsvpSubmissionResult extends RsvpFirestoreUpdate {
  readonly whatsappUrl: string;
}

export interface SubmitRsvpOptions {
  readonly simulateNetworkError?: boolean;
}

/**
 * Normaliza un slug de invitado a minúsculas ASCII sin acentos ni caracteres inválidos.
 */
export function normalizeGuestSlug(rawSlug: string): string {
  return sanitizeText(rawSlug, 100)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/**
 * Simulador de error estrictamente bloqueado a `import.meta.env.DEV`
 * para que jamás pueda activarse en producción.
 */
function isDevTestErrorFlagActive(): boolean {
  if (!import.meta.env.DEV || typeof window === 'undefined') {
    return false;
  }

  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('rsvpTestError') === '1';
  } catch {
    return false;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readOptionalString(value: unknown, maxLength: number): string {
  return typeof value === 'string' ? sanitizeText(value, maxLength) : '';
}

function readOptionalMultiline(value: unknown, maxLength: number): string {
  return typeof value === 'string'
    ? sanitizeMultilineText(value, maxLength)
    : '';
}

function parseTier(value: unknown): TierType {
  return value === 'A' ? 'A' : 'B';
}

function parseCategoria(value: unknown): GuestCategoria {
  if (value === 'Familia' || value === 'Amigos' || value === 'Participación') {
    return value;
  }
  return 'Amigos';
}

function parseTipoInvitacion(
  value: unknown,
  pasesAsignados: number,
): TipoInvitacion {
  if (value === 'participacion' || pasesAsignados <= 0) {
    return 'participacion';
  }
  return 'invitacion';
}

function parseEstado(
  value: unknown,
  tipoInvitacion: TipoInvitacion,
): GuestEstado {
  if (tipoInvitacion === 'participacion') {
    return 'Participación';
  }
  if (
    value === 'Pendiente' ||
    value === 'Confirmado' ||
    value === 'Declinado'
  ) {
    return value;
  }
  return 'Pendiente';
}

function parseNonNegativeInt(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return Math.max(0, Math.floor(value));
  }
  return 0;
}

function parseStringArray(value: unknown, maxItems: number): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((entry): entry is string => typeof entry === 'string')
    .map((entry) => sanitizeText(entry, 100))
    .filter((entry) => entry.length > 0)
    .slice(0, Math.max(0, maxItems));
}

function mapFirestoreDocToGuest(
  docId: string,
  rawData: Record<string, unknown>,
): Guest {
  const id_slug =
    readOptionalString(rawData.id_slug, 80) || normalizeGuestSlug(docId);
  const pasesAsignados = parseNonNegativeInt(rawData.pasesAsignados);
  const tipoInvitacion = parseTipoInvitacion(
    rawData.tipoInvitacion,
    pasesAsignados,
  );
  const effectivePases = tipoInvitacion === 'participacion' ? 0 : pasesAsignados;
  const estado = parseEstado(rawData.estado, tipoInvitacion);
  const asistentesConfirmados =
    estado === 'Confirmado'
      ? Math.min(
          parseNonNegativeInt(rawData.asistentesConfirmados),
          effectivePases,
        )
      : 0;
  const nombresAcompanantes =
    estado === 'Confirmado'
      ? parseStringArray(rawData.nombresAcompanantes, effectivePases)
      : [];

  const notaPersonal = readOptionalMultiline(rawData.notaPersonal, 600);
  const telefono = readOptionalString(rawData.telefono, 30);
  const correo = readOptionalString(rawData.correo, 120);
  const fechaRespuesta =
    typeof rawData.fechaRespuesta === 'string' &&
    rawData.fechaRespuesta.trim().length > 0
      ? rawData.fechaRespuesta.trim()
      : null;

  return {
    id_slug,
    nombreMostrar:
      readOptionalString(rawData.nombreMostrar, 140) ||
      'Nuestros Queridos Invitados',
    categoria: parseCategoria(rawData.categoria),
    // Blindaje extra: una Participación nunca debe heredar privilegios Tier A
    tier: tipoInvitacion === 'participacion' ? 'B' : parseTier(rawData.tier),
    tipoInvitacion,
    pasesAsignados: effectivePases,
    ...(notaPersonal.length > 0 ? { notaPersonal } : {}),
    ...(telefono.length > 0 ? { telefono } : {}),
    ...(correo.length > 0 ? { correo } : {}),
    estado,
    asistentesConfirmados,
    nombresAcompanantes,
    restricciones: readOptionalMultiline(rawData.restricciones, 300),
    cancionSugerida: readOptionalString(rawData.cancionSugerida, 140),
    fechaRespuesta,
  };
}

function isValidStoredDevUpdate(value: unknown): value is RsvpFirestoreUpdate {
  if (!isRecord(value)) return false;
  return (
    (value.estado === 'Confirmado' || value.estado === 'Declinado') &&
    typeof value.asistentesConfirmados === 'number' &&
    Array.isArray(value.nombresAcompanantes) &&
    typeof value.restricciones === 'string' &&
    typeof value.cancionSugerida === 'string' &&
    typeof value.correo === 'string' &&
    typeof value.fechaRespuesta === 'string'
  );
}

function loadDevFallbackUpdate(slug: string): RsvpFirestoreUpdate | null {
  if (!import.meta.env.DEV || typeof window === 'undefined') {
    return null;
  }

  try {
    const raw = window.sessionStorage.getItem(
      `${DEV_RSVP_STORAGE_PREFIX}${slug}`,
    );
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isValidStoredDevUpdate(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function saveDevFallbackUpdate(
  slug: string,
  update: RsvpFirestoreUpdate,
): void {
  if (!import.meta.env.DEV || typeof window === 'undefined') {
    return;
  }

  try {
    window.sessionStorage.setItem(
      `${DEV_RSVP_STORAGE_PREFIX}${slug}`,
      JSON.stringify(update),
    );
  } catch {
    // Ignorar restricciones de sessionStorage en navegación privada
  }
}

/**
 * Consulta un único invitado por su `id_slug` exacto.
 * - Con Firebase configurado: ejecuta `getDoc` sobre `invitados/{slug}` (sin listado).
 * - Sin Firebase en `import.meta.env.DEV`: usa el respaldo local `mockGuests.ts`.
 * - En producción sin configuración o si no existe el documento: retorna `null`.
 */
export async function fetchGuestBySlug(rawSlug: string): Promise<Guest | null> {
  const slug = normalizeGuestSlug(rawSlug);
  if (slug.length === 0 || slug === GENERIC_GUEST_SLUG) {
    return null;
  }

  if (isFirebaseConfigured) {
    try {
      const db = await getFirestoreDb();
      if (!db) return null;

      const { doc, getDoc } = await import('firebase/firestore/lite');
      const snapshot = await getDoc(doc(db, INVITADOS_COLLECTION, slug));
      if (!snapshot.exists()) {
        return null;
      }

      const rawData = snapshot.data();
      if (!isRecord(rawData)) {
        return null;
      }

      return mapFirestoreDocToGuest(snapshot.id, rawData);
    } catch {
      return null;
    }
  }

  if (import.meta.env.DEV) {
    const mockGuest = mockGuests[slug];
    if (!mockGuest) {
      return null;
    }

    const storedUpdate = loadDevFallbackUpdate(mockGuest.id_slug);
    if (!storedUpdate || mockGuest.tipoInvitacion === 'participacion') {
      return mockGuest;
    }

    return {
      ...mockGuest,
      estado: storedUpdate.estado,
      asistentesConfirmados: storedUpdate.asistentesConfirmados,
      nombresAcompanantes: storedUpdate.nombresAcompanantes,
      restricciones: storedUpdate.restricciones,
      cancionSugerida: storedUpdate.cancionSugerida,
      correo: storedUpdate.correo,
      fechaRespuesta: storedUpdate.fechaRespuesta,
    };
  }

  return null;
}

export function buildOptimisticRsvpPreview(
  guest: Guest,
  input: RsvpSubmissionInput,
): RsvpSubmissionResult {
  const nowIso = new Date().toISOString();
  const estado: RsvpResponseEstado = input.estado;
  const isConfirmed = estado === 'Confirmado';

  const cleanAttendees = isConfirmed
    ? input.nombresAcompanantes
        .slice(0, guest.pasesAsignados)
        .map((name) => sanitizeText(name, 100))
        .filter((name) => name.length > 0)
    : [];

  const asistentesConfirmados = isConfirmed
    ? Math.min(
        Math.max(1, Math.floor(input.asistentesConfirmados)),
        guest.pasesAsignados,
      )
    : 0;

  const update: RsvpFirestoreUpdate = {
    estado,
    asistentesConfirmados,
    nombresAcompanantes: cleanAttendees,
    restricciones: isConfirmed
      ? sanitizeMultilineText(input.restricciones ?? '', 300)
      : '',
    cancionSugerida: isConfirmed
      ? sanitizeText(input.cancionSugerida ?? '', 140)
      : '',
    correo: isConfirmed ? sanitizeText(input.correo ?? '', 120) : '',
    fechaRespuesta: nowIso,
  };

  return {
    ...update,
    whatsappUrl: buildRsvpWhatsAppUrl(guest, update),
  };
}

function dispatchOptionalSheetsWebhook(rawSlug: string): void {
  const rawWebhookUrl = import.meta.env.VITE_SHEETS_WEBHOOK_URL;
  const webhookUrl =
    typeof rawWebhookUrl === 'string' ? rawWebhookUrl.trim() : '';

  const normalizedSlug = normalizeGuestSlug(rawSlug);
  if (
    webhookUrl.length === 0 ||
    normalizedSlug.length === 0 ||
    typeof fetch !== 'function'
  ) {
    return;
  }

  // Disparo CORS-safe (text/plain evita preflight OPTIONS en Google Apps Script).
  // El webhook lee el documento autoritativo directo desde Firestore usando solo { slug }.
  void fetch(webhookUrl, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ slug: normalizedSlug }),
    keepalive: true,
  }).catch(() => {
    // Nunca invalidar la confirmación ya guardada en Firestore si el webhook no responde
  });
}

/**
 * Valida y persiste la respuesta RSVP sobre `invitados/{id_slug}` en Cloud Firestore,
 * escribiendo exclusivamente los 7 campos permitidos por `firestore.rules`.
 */
export async function submitRsvpResponse(
  guest: Guest,
  input: RsvpSubmissionInput,
  options?: SubmitRsvpOptions,
): Promise<RsvpSubmissionResult> {
  if (guest.tipoInvitacion === 'participacion' || guest.pasesAsignados < 1) {
    throw new Error(
      'Esta invitación corresponde a una participación y no requiere confirmación de pases.',
    );
  }

  const sanitizedInput: RsvpSubmissionInput = {
    estado: input.estado,
    asistentesConfirmados:
      input.estado === 'Confirmado'
        ? Math.floor(input.asistentesConfirmados)
        : 0,
    nombresAcompanantes:
      input.estado === 'Confirmado'
        ? input.nombresAcompanantes.map((name) => sanitizeText(name, 100))
        : [],
    correo:
      input.estado === 'Confirmado'
        ? sanitizeText(input.correo ?? '', 120)
        : '',
    restricciones:
      input.estado === 'Confirmado'
        ? sanitizeMultilineText(input.restricciones ?? '', 300)
        : '',
    cancionSugerida:
      input.estado === 'Confirmado'
        ? sanitizeText(input.cancionSugerida ?? '', 140)
        : '',
  };

  const schema = createRsvpResponseSchema(guest.pasesAsignados);
  const parsed = schema.safeParse(sanitizedInput);

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    throw new Error(
      firstIssue?.message ??
        'Los datos de confirmación no cumplen con los requisitos de la invitación.',
    );
  }

  if (
    (import.meta.env.DEV && isDevTestErrorFlagActive()) ||
    options?.simulateNetworkError
  ) {
    throw new Error(
      'No pudimos registrar tu confirmación en este momento. Verifica tu conexión e intenta nuevamente.',
    );
  }

  const result = buildOptimisticRsvpPreview(guest, {
    estado: parsed.data.estado,
    asistentesConfirmados: parsed.data.asistentesConfirmados,
    nombresAcompanantes: parsed.data.nombresAcompanantes,
    correo: parsed.data.correo,
    restricciones: parsed.data.restricciones,
    cancionSugerida: parsed.data.cancionSugerida,
  });

  // Payload exacto con únicamente los 7 campos permitidos en `firestore.rules`
  const firestorePayload: RsvpFirestoreUpdate = {
    estado: result.estado,
    asistentesConfirmados: result.asistentesConfirmados,
    nombresAcompanantes: result.nombresAcompanantes,
    restricciones: result.restricciones,
    cancionSugerida: result.cancionSugerida,
    correo: result.correo,
    fechaRespuesta: result.fechaRespuesta,
  };

  if (isFirebaseConfigured) {
    const db = await getFirestoreDb();
    if (!db) {
      throw new Error(
        'El servicio de confirmación no está disponible en este momento. Intenta nuevamente.',
      );
    }

    const { doc, updateDoc } = await import('firebase/firestore/lite');
    await updateDoc(doc(db, INVITADOS_COLLECTION, guest.id_slug), {
      estado: firestorePayload.estado,
      asistentesConfirmados: firestorePayload.asistentesConfirmados,
      nombresAcompanantes: firestorePayload.nombresAcompanantes,
      restricciones: firestorePayload.restricciones,
      cancionSugerida: firestorePayload.cancionSugerida,
      correo: firestorePayload.correo,
      fechaRespuesta: firestorePayload.fechaRespuesta,
    });

    dispatchOptionalSheetsWebhook(guest.id_slug);
    return result;
  }

  if (import.meta.env.DEV) {
    await new Promise<void>((resolve) => {
      window.setTimeout(resolve, DEV_SIMULATED_DELAY_MS);
    });
    saveDevFallbackUpdate(guest.id_slug, firestorePayload);
    dispatchOptionalSheetsWebhook(guest.id_slug);
    return result;
  }

  throw new Error(
    'El servicio de confirmación no se encuentra configurado. Contáctanos por WhatsApp para confirmar.',
  );
}
