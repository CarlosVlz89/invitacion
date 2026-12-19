# ESPECIFICACIONES TÉCNICAS FORMALES
## Plataforma de Invitaciones Digitales de Alta Gama: Montse & Gerardo (2027)

---

### 1. Resumen Ejecutivo y Objetivos del Proyecto

El objetivo es diseñar y construir una **Single Page Application (SPA)** de experiencia editorial inmersiva (*Scrollytelling*) para la boda de **Montse & Gerardo**, con fechas programadas para:
* **Boda Civil:** Viernes 16 de Julio de 2027.
* **Boda Religiosa y Recepción:** Sábado 17 de Julio de 2027.

#### Objetivos Clave:
1. **Impacto Estético y Emocional:** Diseño editorial de alta costura inspirado en el moodboard aprobado por los novios, con protagonismo equilibrado de **Warm Cream (`#F2ECE1`)**, **Deep Burgundy (`#4F141C`)** y **Olive Green (`#555F36` / `#3C4224`)**, reservando `#2D231E` exclusivamente para lectura de texto sobre papel crema.
2. **Cero Fugas de Información (Tier Isolation):** Segmentación estricta entre invitados de fin de semana completo (Tier A) e invitados del día principal (Tier B). El usuario nunca debe inferir la existencia de eventos a los que no fue convocado.
3. **RSVP "Cero Platos Fantasma":** Validación estricta y blindada del número de asistentes asignados, captura nominal de comensales, restricciones dietéticas y despacho dual (Base de Datos + WhatsApp prellenado).
4. **Resilencia y Accesibilidad Móvil:** Carga ultrarrápida (Core Web Vitals óptimos: LCP < 1.2s, INP < 100ms, CLS = 0), compatible con Safari iOS y Android Chrome, garantizando la reproducción de audio bajo políticas de *polite autoplay*.

---

### 2. Stack Tecnológico y Arquitectura del Sistema

| Capa | Tecnología | Justificación Técnica |
| :--- | :--- | :--- |
| **Core UI** | React 19 + TypeScript | Uso de transiciones modernas, `useActionState`, tipado estricto de datos y renderizado concurrente sin overhead. |
| **Tooling & Bundler** | Vite 6 | Tiempos de arranque instantáneos (HMR), optimización de assets estáticos y generación de bundles eficientes. |
| **Base de Datos & Realtime** | Cloud Firestore | Almacén NoSQL distribuido en tiempo real para consulta por ID de invitado y actualizaciones instantáneas con latencia mínima. |
| **Backoffice / Master Sheet** | Google Sheets + Google Apps Script | Interfaz no-code para los novios con sincronización bidireccional automática hacia/desde Firestore. |
| **Motor de Estilos** | Tailwind CSS v3.4 / v4 | Design tokens mapeados a variables CSS con utility classes, garantizando cero CSS muerto y máxima consistencia. |
| **Animación & Motion** | Framer Motion | Animaciones declarativas coordinadas con el scroll (`useScroll`, `useTransform`), transiciones de presencia física y modales. |
| **Iconografía** | Lucide React | Iconos SVG vectoriales ultra ligeros con trazo consistente (1.25px / 1.5px stroke width). |
| **Manejo de Formularios** | React Hook Form + Zod | Validación de esquemas en tiempo de compilación y ejecución, previniendo inyecciones de datos no autorizadas. |
| **Servicio de Correo** | Resend (Transactional API) | Envío de correos HTML estilizados de confirmación y recordatorios programados sin costo por conversación de WhatsApp. |
| **Audio Engine** | HTML5 Audio API + Howler.js | Manejo de desbloqueo de audio context en primer gesto del usuario, loop sin pausas y control de volumen gradual. |

#### 2.1. Compatibilidad de Navegadores y Resiliencia Móvil (`browserslist`)
* **Línea Base de Producción (`package.json` → `browserslist.production`):** Definida explícitamente en la raíz del repositorio (`>0.2%`, `not dead`, `not op_mini all`, `iOS >= 14`, `Safari >= 14`) para garantizar compatibilidad moderna en el tráfico móvil prioritario (Safari iOS y Chrome Android vía WhatsApp) y acotar la resolución de herramientas como `@vitejs/plugin-react` / Babel y Autoprefixer dentro del proyecto.
* **Línea Base de Desarrollo (`browserslist.development`):** Última versión de Chrome, Firefox y Safari (`last 1 chrome/firefox/safari version`) para agilizar la transformación en desarrollo local.

#### 2.2. Infraestructura y Despliegue Continuo (GitHub Pages y Firebase Hosting)
* **Ruta Base Dinámica (`vite.config.ts`):** Configurada mediante `base: process.env.VITE_BASE_PATH || '/'`, manteniendo intacta la compatibilidad en raíz (`/`) para desarrollo local y despliegues en **Firebase Hosting**, al tiempo que habilita despliegues en subcarpeta sin romper referencias a assets estáticos.
* **Despliegue Continuo en GitHub Pages (`.github/workflows/deploy-pages.yml`):** Workflow de GitHub Actions activado automáticamente en cada `push` a `main` (y manualmente vía `workflow_dispatch`). Ejecuta `npm ci`, `npx tsc --noEmit` y `npm run build` con `VITE_BASE_PATH=/invitacion/`, publicando el artefacto generado desde `./dist` mediante `actions/upload-pages-artifact@v3` y `actions/deploy-pages@v4` sin versionar `dist/` en la rama `main` (permanece en `.gitignore`).

---

### 3. Sistema de Diseño (Design Tokens & UI Foundation)

#### 3.1. Paleta Cromática y Tokens Semánticos
```css
:root {
  /* Fondos y Papelería Editorial (Warm Cream) */
  --bg-primary: #F2ECE1;                 /* Papel lino crema cálido */
  --bg-surface: #E6DEC8;                 /* Crema profundo para acentos de papel */
  --bg-card: rgba(250, 247, 241, 0.90);  /* Superficie clara armonizada con backdrop-blur */

  /* Bordes y Filetes 1px */
  --border-subtle: #D8CEBC;              /* Delimitador de 1px cálido */
  --border-divider: #D8CEBC;

  /* Tipografía sobre Papel Crema */
  --text-primary: #2D231E;               /* Café espresso exclusivo para lectura sobre crema */
  --text-secondary: #5C4D44;             /* Mocha de alto contraste WCAG AA (>= 6.0:1) */
  --text-muted: #78685E;                 /* Detalles y placeholders secundarios */

  /* Protagonistas del Moodboard: Deep Burgundy & Olive Green */
  --accent-burgundy: #4F141C;            /* Bandas oscuras, sello de cera, CTA RSVP y monograma M & G */
  --accent-burgundy-hover: #3E0E15;      /* Estado hover / velo de contraste */
  --accent-olive: #3C4224;               /* Estatus confirmados, badges y detalles botánicos */
  --surface-olive-envelope: #555F36;     /* Cuerpo y solapa del sobre de entrada C00 */
  --surface-olive-envelope-dark: #454E2B;/* Sombra de pliegue y relieve del sobre C00 */

  /* Canales RGB para opacidad nativa en Tailwind CSS v3 */
  --bg-cream-rgb: 242 236 225;
  --bg-cream-deep-rgb: 230 222 200;
  --bg-card-rgb: 250 247 241;
  --border-divider-rgb: 216 206 188;
  --text-espresso-rgb: 45 35 30;
  --text-mocha-rgb: 92 77 68;
  --text-muted-rgb: 120 104 94;
  --accent-burgundy-rgb: 79 20 28;
  --accent-burgundy-hover-rgb: 62 14 21;
  --accent-olive-rgb: 60 66 36;
  --surface-olive-envelope-rgb: 85 95 54;
  --surface-olive-envelope-dark-rgb: 69 78 43;
}
```

#### 3.2. Tipografía Editorial
* **Display / Títulos:** `Cormorant Garamond` / `Playfair Display` (Serif editorial, font-weight 400/500, letter-spacing ligero).
* **Acentos de Firma y Fechas:** `Pinyon Script` / `Alex Brush` (Caligrafía clásica, uso dosificado en nombres y fechas clave).
* **Cuerpo y Datos Operativos:** `Plus Jakarta Sans` / `Inter` (Sans-serif funcional, `tracking-wider`, alta legibilidad en móviles).

#### 3.3. Layout Editorial de Revista, Fotografía y Assets Raster (`src/assets/images/`)
* **Layout Editorial de Revista (Desktop + Mobile):** Cada sección emplea bandas *full-bleed* sobre **Warm Cream (`#F2ECE1`)** o **Deep Burgundy (`#4F141C`)** con una columna editorial interior contenida (`max-w-3xl` / `768px`), ritmo vertical generoso (`py-20 md:py-28`) y filetes finos `1px` (`#D8CEBC`), evitando grillas pesadas tipo SaaS en favor de directorios apilados (`divide-y divide-divider`) y líneas de tiempo centradas.
* Fotografía blanco y negro / sepia cálido con contraste editorial y grano sutil (`object-cover object-center`, sin deformaciones por `object-fill`).
* Monograma vectorial estilizado `M & G` en SVG puro escalable (`MonogramMG`).
* **Resolución Raster Exclusiva (`src/config/editorialAssets.ts`):** El manifiesto utiliza `import.meta.glob` sobre `src/assets/images/*.{avif,webp,jpg,jpeg,png}` respetando el orden de prioridad `.avif` > `.webp` > `.jpg` > `.jpeg` > `.png`. Si la carpeta está vacía o solo contiene algunos archivos (por ejemplo, `couple-cameo-photo.webp`), los componentes degradan limpiamente a un acabado tipográfico editorial con filetes `1px`, doble marco CSS y monograma `M & G` (omitiendo contenedores de ilustración vacíos hasta recibir el archivo real).
* **Assets Activos Actuales (11 raster `.webp` optimizados, `0 B` EXIF, todos bajo `targetMaxSizeKb`, cero SVG clipart):**
  1. `src/assets/images/cotton-paper-tile.webp` (`cottonPaperTile`, `512×512` / `1:1` RGB repetible sin costuras, `38.53 KB` <= `45 KB`) — Papel algodón artesanal 600g Warm Cream (`#F2ECE1`) aplicado vía `.editorial-cotton-paper` (`420px × 420px`, `repeat`) en `EditorialSurface` (`paper-ivory`, `letterpress-card`), panel tipográfico desktop de `HeroSection`, `EditorialModal`, `EditorialNav` y `FloatingAudioPlayer` (`lazy`, `async`).
  2. `src/assets/images/botanical-emboss-branch.webp` (`botanicalEmbossBranch`, `480×720` / `2:3` RGBA con máscara alfa de relieve, `41.83 KB` <= `45 KB`) — Ramas de olivo prensadas sin tinta (*blind embossing*) montadas por `BlindEmbossMargins` en márgenes laterales (`left-0` y `right-0 -scale-x-100`, `w-20 sm:w-32 md:w-44`, `aria-hidden="true"`, `pointer-events-none`) de `VenueSection`, `ItinerarySection` y `DressCodeSection` (`lazy`, `async`).
  3. `src/assets/images/envelope-texture.webp` (`envelopeTexture`, `840×630` / `4:3`, `23.81 KB` <= `75 KB`) — Papel algodón fino mate Verde Olivo (`#555F36`) en el bolsillo y solapa de `WaxSealEntrance` (`eager`, `sync`, `fetchPriority="high"`).
  4. `src/assets/images/envelope-lining-olive.webp` (`envelopeLiningOlive`, `1200×900` / `4:3`, `78.28 KB` <= `85 KB`) — Forro interior botánico tono sobre tono en Verde Olivo (peonías y olivo acuarelado) revelado al desplegar la solapa superior 3D (`eager`, `sync`).
  5. `src/assets/images/wax-seal-burgundy.webp` (`waxSealBurgundy`, `320×320` / `1:1` RGBA transparente, `15.21 KB` <= `45 KB`) — Sello de cera artesanal orgánico Deep Burgundy con borde irregular y centro liso para superposición del monograma `M & G` en Foil Oro Viejo dentro de `WaxSealEntrance` (`eager`, `sync`).
  6. `src/assets/images/vellum-overlay.webp` (`vellumOverlay`, `800×1400` / `4:7`, `20.24 KB` <= `70 KB`) — Papel vegetal translúcido Warm Cream (`#F2ECE1`) en las hojas simétricas de `WaxSealEntrance` (`eager`, `sync`, `fetchPriority="high"`).
  7. `src/assets/images/hero-couple-bw.webp` (`heroCoupleBw`, `1080×1350` / `4:5`, `117.83 KB` <= `140 KB`) — Retrato vertical B&N de Montse y Gerardo a sangre en móvil y en lámina izquierda 50/50 en Desktop dentro de `HeroSection` (`eager`, `sync`, `object-cover object-top`).
  8. `src/assets/images/countdown-relief-bg.webp` (`countdownReliefBg`, `1440×1200` / `6:5`, `57.01 KB` <= `120 KB`) — Papel algodón Deep Burgundy (`#4F141C`) con velo `bg-burgundy/30` en `CountdownBand` y `<footer>` (`lazy`, `async`).
  9. `src/assets/images/couple-cameo-photo.webp` (`coupleCameoPhoto`, `720×960` / `3:4`, `38.54 KB` <= `130 KB`) — Retrato editorial B&N cálido de Montse y Gerardo en `ScratchCameo` (`lazy`, `async`, `object-cover object-center`).
  10. `src/assets/images/editorial-divider-bw.webp` (`editorialDividerBw`, `1440×900` / `16:10`, `89.07 KB` <= `140 KB`) — Intermedio fotográfico B&N a sangre (`EditorialPhotoDivider`) insertado entre `ItinerarySection` y `DressCodeSection` (`lazy`, `async`, `object-cover object-[50%_32%]`).
  11. `src/assets/images/botanical-card-frame.webp` (`botanicalCardFrame`, `1000×1200` / `5:6`, `19.07 KB` <= `95 KB`) — Marco botánico olivo compuesto con `mix-blend-multiply` y velo `bg-card/15` sobre `.editorial-cotton-paper` en `RsvpSection` y `EditorialModal` (`lazy`, `async`).
  * Las 5 claves opcionales restantes (`heroFrameOrnament`, `venueEngraving`, `itineraryCurtains`, `dressCodeSketch`, `logisticsStamp`) operan con fallbacks tipográficos/CSS/SVG minimalistas sin contenedores vacíos.
* **Sistema de Acabados Táctiles de Imprenta (`src/index.css`):**
  * **`.editorial-cotton-paper`:** Fondo continuo de papel algodón 600g (`cotton-paper-tile.webp`, `background-repeat: repeat`, `background-size: 420px 420px`) sobre `#F2ECE1`, con respaldo `background-image: none` en `@media (forced-colors: active)`.
  * **`.editorial-letterpress`:** Presión en bajorrelieve para títulos serif, subtítulos, etiquetas y nombres de recintos/hoteles sobre papel crema (`text-shadow: 0 1px 0 rgba(255, 255, 255, 0.78), 0 -0.5px 0 rgba(45, 35, 30, 0.16)`).
  * **`.editorial-engraving`:** Grabado/termografía con micro-relieve para encabezados caligráficos `Pinyon Script` (`text-shadow: 0 1px 1px rgba(45, 35, 30, 0.16), 0 0.5px 0 rgba(255, 255, 255, 0.45)`).
  * **`.editorial-debossed-rule-x` / `.editorial-debossed-rule-y`:** Filetes divisores de `1px` en `#CBBFA9` con brillo adyacente `1px` en `rgba(255, 255, 255, 0.78)` simulando cuño seco sobre el algodón (`background-color: CanvasText` en Forced Colors Mode).
  * **`.editorial-foil-gold`:** Acabado metálico *Hot Stamping* Oro Viejo (`color: #E6D2A2` fallback sólido >= `9.6:1` sobre `#4F141C`, más gradiente `135deg var(--in-oklab)` `#CFAF77 -> #F5E7C6 -> #B69358 -> #EBD9B3` con `background-clip: text` condicionado con `@supports` y `drop-shadow(0 1px 1px rgba(24, 5, 8, 0.45))`), restringido estrictamente a superficies Deep Burgundy (`CountdownBand` y `MonogramMG` variantes `foil-gold` / `burgundy-seal`). Nunca se aplica sobre crema `#F2ECE1`.
* **Priorización de Carga (`LCP < 1.2s`, `CLS = 0`):** `fetchPriority="high"` se restringe estrictamente a los 2 recursos críticos de entrada (`envelopeTexture`, `vellumOverlay`); `envelopeLiningOlive`, `waxSealBurgundy` y `heroCoupleBw` cargan `eager`/`sync` sin saturar prioridad de red; el resto utiliza `loading="lazy"` y `decoding="async"` omitiendo `fetchPriority`, todos con dimensiones `width`/`height` y `aspect-ratio` explícitos.

---

### 4. Modelo de Datos y Validación (TypeScript & Schemas)

#### 4.1. Definición de Entidades y Contrato 1:1 con Cloud Firestore `invitados` (`src/types/rsvp.ts`)

El modelo refleja de manera exacta la colección de Cloud Firestore `invitados` (ID de documento = `id_slug`) y las columnas del Google Sheet maestro:

```typescript
export type TierType = 'A' | 'B';
export type GuestCategoria = 'Familia' | 'Amigos' | 'Participación';
export type TipoInvitacion = 'invitacion' | 'participacion';
export type GuestEstado = 'Pendiente' | 'Confirmado' | 'Declinado' | 'Participación';
export type RsvpResponseEstado = 'Confirmado' | 'Declinado';

export interface Guest {
  // --- Metadatos de Solo Lectura (Propiedad de los Novios / Google Sheets) ---
  readonly id_slug: string;                     // ID de documento en Firestore (ej. "carlos-fernando-martinez")
  readonly nombreMostrar: string;               // Nombre a mostrar en sobre, portada y pase
  readonly categoria: GuestCategoria;           // 'Familia' | 'Amigos' | 'Participación'
  readonly tier: TierType;                      // 'A' (fin de semana) | 'B' (día principal)
  readonly tipoInvitacion: TipoInvitacion;      // 'invitacion' | 'participacion'
  readonly pasesAsignados: number;              // 0 para 'participacion'; >= 1 para 'invitacion'
  readonly notaPersonal?: string;               // Dedicatoria secreta opcional (PersonalNoteSection)
  readonly telefono?: string;                   // Respaldo de contacto

  // --- Respuesta RSVP (Únicos 7 campos escribibles desde la Web bajo firestore.rules) ---
  readonly estado: GuestEstado;                 // 'Pendiente' | 'Confirmado' | 'Declinado' | 'Participación'
  readonly asistentesConfirmados: number;       // 0 si Declinado; 1..pasesAsignados si Confirmado
  readonly nombresAcompanantes: readonly string[]; // Lista nominal (máx. pasesAsignados)
  readonly restricciones: string;               // Restricciones dietéticas / alergias (máx. 300)
  readonly cancionSugerida: string;             // Canción sugerida para la pista (máx. 140)
  readonly correo?: string;                     // Correo opcional para confirmación y recordatorios (máx. 120)
  readonly fechaRespuesta: string | null;       // Timestamp ISO 8601 de última respuesta
}
```

#### 4.2. Validación de Cero Platos Fantasma (`src/types/rsvp.ts` y `src/utils/sanitize.ts`)
* **Sanitización Anti-XSS (`src/utils/sanitize.ts`):** Todas las cadenas ingresadas (nombres, restricciones dietéticas, canción sugerida, correo y slugs de búsqueda) se limpian mediante `sanitizeText` / `sanitizeMultilineText` eliminando etiquetas HTML, caracteres de control y espacios redundantes antes de validar y persistir.
* **Esquemas Declarativos Zod (`createRsvpSchema(pasesAsignados)` y `createRsvpResponseSchema(pasesAsignados)`):**
  * `estado`: `'Confirmado' | 'Declinado'`.
  * `asistentesConfirmados`: `0` si `'Declinado'`; entero entre `1` y `pasesAsignados` si `'Confirmado'`.
  * `nombresAcompanantes`: arreglo limpio con longitud máxima `pasesAsignados`; cada nombre exige mínimo 2 palabras alfabéticas de al menos 2 caracteres y rechaza dígitos y placeholders genéricos (`"Acompañante"`, `"Invitado"`, `"Persona"`, `"N/A"`, `"Test"`, etc.).
  * `correo`: opcional; si contiene texto, valida formato de email y límite `<= 120` caracteres.
  * `restricciones`: opcional (`<= 300` caracteres); `cancionSugerida`: opcional (`<= 140` caracteres).
* **Variables de Entorno Requeridas (`.env.example` + GitHub Actions Secrets en `.github/workflows/deploy-pages.yml`):**
  * `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID` y `VITE_SHEETS_WEBHOOK_URL` (opcional, reservado para Fase 3B). Ninguna credencial real se versiona en Git (`.env.local` excluido vía `.gitignore`).
* **Reglas de Seguridad (`firestore.rules`):**
  * `allow list: if false; allow get: if true; allow create, delete: if false;` sobre `/invitados/{slug}`.
  * `allow update` bloquea `tipoInvitacion == 'participacion'` y `pasesAsignados < 1`, restringe `affectedKeys().hasOnly(...)` a los 7 campos RSVP, exige coherencia entre `estado`, `asistentesConfirmados <= resource.data.pasesAsignados` y `nombresAcompanantes`, y aplica límites de longitud en todos los strings. Catch-all final denegando cualquier otra ruta.

---

### 5. Arquitectura de Sincronización Bidireccional (Google Sheets ⇄ Firestore)

Los novios administran la lista de invitados en Google Sheets sin interactuar con consolas de bases de datos. La aplicación web opera sobre Cloud Firestore con latencia sub-segundo. Para garantizar la integridad de datos y eliminar condiciones de carrera (*race conditions*), se establece un protocolo de soberanía estricta de columnas y sincronización asíncrona.

```
       [GOOGLE SHEETS (Master)]
         ▲              │
         │ (Webhook)    │ (Apps Script Menu:
         │              │  "Actualizar Invitaciones en Web")
         │              ▼
    [doPost(e)]   [Firestore Batch Write: merge=true]
         ▲              │
         │              ▼
   [rsvpService] ──► [CLOUD FIRESTORE (Colección 'guests')]
         ▲              │
         │ (Optimistic  │ (Listener / Fetch)
         │  RSVP)       ▼
       [WEB APP (React 19 Frontend)]
```

#### 5.1. Soberanía de Datos y Columnas (Google Sheets)

| Columna en Sheets | Tipo de Dato | Propiedad / Autoridad | Regla de Permisos y Protección |
| :--- | :--- | :--- | :--- |
| **ID (Único)** | `String` (ej. `GM-001`) | Novios (Sheets) | Llave primaria inmutable. No editable una vez emitido. |
| **Nombre Invitación** | `String` | Novios (Sheets) | Lectura para la Web. Modificable por los novios. |
| **Pases Asignados** | `Number` ($\ge 1$) | Novios (Sheets) | Lectura para la Web. Define el tope absoluto de RSVP. |
| **Tier (A/B)** | `Enum ('A', 'B')` | Novios (Sheets) | Lectura para la Web. Define eventos visibles. |
| **Email** | `String` (opcional) | Novios (Sheets) | Destino de recordatorios transaccionales (Resend). |
| **Teléfono** | `String` (opcional) | Novios (Sheets) | Respaldo para contacto / WhatsApp. |
| **Estatus Web** | `Enum ('Pendiente', 'Confirmado', 'Declinado')` | **Web (Firestore)** | **Bloqueada en Sheets:** Modificada exclusivamente por la web. |
| **Asistentes Confirmados** | `String` (Lista delimitada) | **Web (Firestore)** | **Bloqueada en Sheets:** Modificada exclusivamente por la web. |
| **Restricciones Dietéticas / Alergias** | `String` | **Web (Firestore)** | **Bloqueada en Sheets:** Modificada exclusivamente por la web. |
| **Fecha de Confirmación** | `ISO Date / String` | **Web (Firestore)** | **Bloqueada en Sheets:** Modificada exclusivamente por la web. |

> [!IMPORTANT]
> **Principio de No-Invasión:** Las celdas de asistencia en Google Sheets se configuran con *Protección de Rango* para evitar ediciones manuales accidentales por parte de los novios.

#### 5.2. Flujo Sheets ➔ Firestore (Alta y Edición de Invitados)
* **Ubicación del Código:** `/scripts/apps-script/sheetsSync.js`.
* **Activador:** Menú personalizado en la hoja de cálculo: `Invitaciones ➔ Actualizar Invitaciones en Web`.
* **Mecanismo de Ejecución:**
  1. Lectura en bloque de la hoja mediante `sheet.getDataRange().getValues()`.
  2. Parseo y tipado de metadatos (ignora filas vacías o sin ID).
  3. Despacho en lotes (*batch writes* de hasta 500 operaciones por lote) hacia la colección `guests` de Firestore vía REST API o conector de servicio.
  4. **Directiva de Fusión:** `batch.set(docRef, guestPayload, { merge: true })`.
  5. **Invariante Crítica:** El payload emitido desde Sheets **no incluye** los campos de asistencia si en Firestore ya existe un estatus `confirmado` o `declinado`. Solo actualiza metadatos (`nombreInvitacion`, `pasesAsignados`, `tier`, `email`, `telefono`), previniendo sobreescrituras destructivas.

#### 5.3. Flujo Web / Firestore ➔ Sheets (Confirmación RSVP en Tiempo Real)
* **Ubicación del Servicio:** `src/services/rsvpService.ts`.
* **Experiencia de Usuario (UI Optimista en React 19):**
  1. El usuario completa el formulario y presiona "Confirmar Asistencia".
  2. El frontend aplica inmediatamente un estado optimista (`useOptimistic` / `useTransition`): la interfaz muestra de inmediato el estado de confirmación, insignia en verde Olive y botón de WhatsApp listo, brindando percepción de latencia cero.
  3. En segundo plano, `rsvpService.confirmarRSVP()` ejecuta:
     * **Paso A (Firestore):** Actualización atómica del documento con `estatusWeb: 'confirmado'`, `asistentesConfirmados`, `restriccionesDieteticas`, `fechaConfirmacion: new Date().toISOString()`, `syncOrigin: 'web'`.
     * **Paso B (Webhook a Sheets):** Invocación HTTP asíncrona hacia el endpoint de Google Apps Script (`doPost(e)` desplegado como Web App con acceso anónimo autorizado vía clave secreta en headers/params).
* **Lógica del Webhook (`doPost` en Apps Script):**
  1. Recibe el payload `{ guestId, estatusWeb, asistentesConfirmados, restriccionesDieteticas, fechaConfirmacion }`.
  2. Localiza la fila en Sheets evaluando la columna `ID (Único)`.
  3. Escribe únicamente en las celdas de las columnas de Asistencia.
  4. Aplica formato visual condicional: resalta la fila completa con fondo verde sutil (`#E8F0E6`) y texto en verde olivo (`#3C4224`) para confirmados, o ámbar claro para declinados.
* **Compatibilidad de Infraestructura:** Esta arquitectura mediante Web App `doPost(e)` funciona al 100% en el **Plan Gratuito Spark de Firebase**, ya que el cliente web (o el backend) invoca el webhook directamente sin requerir outbound networking de pago en Cloud Functions. Si el proyecto migra a Blaze, puede alternarse con un trigger `onDocumentUpdated` de Firebase Functions.

#### 5.4. Prevención de Condiciones de Carrera (Race Conditions)
1. **Separación de Campos Mutables:** Sheets nunca escribe en campos de asistencia y la Web nunca altera el ID, pases asignados ni el Tier del invitado.
2. **Control de Marcas de Tiempo:** Cada documento cuenta con `updatedAt` y `lastSyncedAt`. Si un lote de Sheets se ejecuta mientras un invitado confirma, el merge granular a nivel de campo en Firestore garantiza que ambas operaciones coexistan armónicamente sin pérdida de datos.

---

### 6. Arquitectura de Módulos y Flujos de Usuario

```
[Acceso por URL: /?guest=ID]
        │
        ▼
[C00: Experiencia de Entrada (Sobre Virtual & Sello de Cera)]
        │ (Tap en Sello: Unlock Audio + Apertura 3D)
        ▼
[Auth & Segmentación Context] ──(ID Inválido)──► [Vista Invitación General / Buscador]
        │
        ├─────────────────────────────┬─────────────────────────────┐
        ▼                             ▼                             ▼
[Tier A: Fin de Semana]      [Tier B: Día Principal]       [Módulos Universales]
- Civil: Viernes 16 Jul       - Religiosa: Sábado 17 Jul    - Hero con Monograma & Countdown
- Hospedaje: Hotel Sede (QR)  - Hospedaje: Convenios        - Audio Controller Flotante
- RSVP: Dual (Civil + Sábado) - RSVP: Sábado Exclusivo      - Dress Code & Guía Estilo
                                                            - Mesa Regalos & CLABE
                                                            - Despacho Dual RSVP (DB + WhatsApp)
```

#### 6.1. C00: Experiencia de Entrada Full-Bleed (Sobre de 4 Solapas Diagonales en Papel Oliva con Relieve en Seco + Sello Orgánico Borgoña)
* **Sobre Físico a Pantalla Completa (`100vw × 100dvh`) y Ciclo de Vida en Memoria:** Bloqueo inicial de borde a borde (`fixed inset-0 z-50 w-full h-[100dvh] overflow-hidden`, `role="dialog"`, `aria-modal="true"`) mientras `<main>` y `<footer>` permanecen `inert`. El estado `isOpened` vive exclusivamente en memoria dentro de `GuestContext` (sin persistencia en `sessionStorage`), reapareciendo al recargar (`F5`). Construido en CSS puro (`src/index.css`) y SVG inline ligero con **4 solapas diagonales** (`clip-path` en izquierda `polygon(0 0, 52% 50%, 0 100%)`, derecha `polygon(100% 0, 48% 50%, 100% 100%)`, inferior `polygon(0 100%, 50% 45%, 100% 100%)` y superior móvil `polygon(0 0, 100% 0, 50% 53%)`), envueltas en wrappers con `filter: drop-shadow(...)` realista y papel algodón verde oliva mate (`#525A40` / `#4A5239` con variación tonal de luz superior + grano fino CSS `.editorial-olive-paper-grain`).
* **Relieve en Seco Monocromático (Blind Emboss) y Portada Cerrada Sin Fecha:** Cada solapa incorpora ramas finas de olivo en SVG inline (`aria-hidden="true"`, `pointer-events-none`) mediante doble trazo desfasado `~1px` estrictamente tono sobre tono (luz superior-izquierda `rgba(232, 238, 214, 0.22)` y sombra inferior-derecha `rgba(22, 27, 15, 0.36)`), distribuidas de forma asimétrica (rama larga descendiendo por el lado derecho de la solapa superior, brotes laterales y dos ramas delicadas en las esquinas inferiores). Se omite por completo cualquier fecha y texto operativo ("Toca para abrir") sobre el sobre cerrado; únicamente se presenta `PARA` + el destinatario personalizado en caligrafía `Pinyon Script` (`.editorial-envelope-letterpress`, `#F2ECE1/92`) anclado en el tercio superior ancho de la solapa superior (`top-[9%] sm:top-[11%]`) para girar solidariamente con el papel al abrirse.
* **Sello de Lacre Orgánico Borgoña (`M & G` Tono Sobre Tono):** Botón nativo interactivo (`<button type="button">`, `aria-label="Abrir invitación de Montse y Gerardo"`, anillo `focus-visible` accesible) centrado sobre el vértice central (`top-[51%] left-1/2`, tamaño protagonista `w-32 h-32 sm:w-36 sm:h-36`). Construido en SVG de alta precisión con silueta orgánica irregular de cera derretida (`#6E2231` → `#4E121D` → `#310810`), borde grueso moldeado con reflejos especulares suaves, aro interior hundido, sombra de contacto realista sobre el papel oliva y monograma **`M & G`** (serif clásico + `&` cursivo) troquelado **borgoña sobre borgoña** sin rellenos blancos ni dorados planos.
* **Desbloqueo Síncrono de Audio ("Polite Autoplay Resolution"):** El toque/clic sobre el sello dispara sincrónicamente `unlockAndPlayAudio()` dentro del mismo evento de usuario antes de iniciar la apertura, bloqueando dobles clics.
* **Coreografía de Apertura 3D Realista Hacia Arriba (GPU-Only, ~`1.25s` total):**
  1. **Tiempo 1 (`0.0s – 0.28s`):** El sello de lacre se desprende suavemente (`opacity: 0`, `scale: 0.9`, `y: -8`).
  2. **Tiempo 2 (`0.14s – 0.82s`, curva `[0.22, 1, 0.36, 1]`):** La solapa superior triangular se abre hacia arriba en 3D (`rotateX: 0deg → 180deg`, `transform-origin: top center`, escenario `perspective: 1400px`, `transform-style: preserve-3d` y caras delantera/trasera con `-webkit-backface-visibility: hidden`), mostrando su forro interior en papel algodón crema cálido (`#F2ECE1`) al cruzar los `90°`.
  3. **Tiempo 3 (`0.58s – 1.25s`, curva `[0.22, 1, 0.36, 1]`):** El cuerpo completo del sobre desciende y se desvanece suavemente (`y: '100%'`, `opacity: 0`), revelando la portada `HeroSection` con su fecha blindada por Tier y desmontándose limpiamente al concluir (`onAnimationComplete`).
* **Accesibilidad:** Bajo `useReducedMotion()` (`prefers-reduced-motion: reduce`), omite el giro 3D de la solapa y el desplazamiento vertical para ejecutar únicamente un fundido de opacidad suave (`0.35s`) preservando intacto el desbloqueo de audio; en `@media (forced-colors: active)`, desactiva texturas y sombras en favor de `Canvas` / `CanvasText`.

#### 6.2. Portada Hero Fotográfica A Sangre, Banda Countdown en Deep Burgundy y Marco en Arco con Revelado al Scroll (`ScratchCameo`)
* **Portada Editorial Fotográfica (`HeroSection`):** Presenta `hero-couple-bw.webp` en B&N con encuadre limpio (`object-cover object-top`): en móvil (`< 768px`) a sangre completa (`100dvh`) con velos degradados suaves solo en bordes superior e inferior para garantizar contraste WCAG AA en `Montse & Gerardo` (`Pinyon Script`, `text-cream`), fecha blindada por Tier y línea vertical de scroll; en Desktop (`>= 768px`) como pliego asimétrico editorial 50/50 (fotografía vertical íntegra a la izquierda + portada tipográfica sobre Warm Cream `#F2ECE1` con medallón `MonogramMG` `variant="burgundy-seal"` texturizado con papel algodón `cotton-paper-tile.webp` en `mix-blend-soft-light` y foil oro viejo, `Montse & Gerardo`, pases reservados sin badges SaaS y fecha blindada a la derecha).
* **Banda Oscura de Cuenta Regresiva (`CountdownBand`):** Construida sobre `EditorialSurface` variante `relief-dark` (**Deep Burgundy `#4F141C`**, contraste WCAG AA `12.32:1` con texto `#F2ECE1`), muestra Días, Horas, Minutos y Segundos con `tabular-nums` apuntando al 17 de Julio de 2027 sin filtrar datos del Viernes a invitados Tier B.
* **Pieza Editorial en Arco con Revelado Automático al Scroll (`ScratchCameo`):** Integrada debajo de la Cuenta Regresiva sobre la banda Deep Burgundy como un `<figure>` semántico y contemplativo (sin botón ni textos operativos de UI) con silueta arquitectónica en arco (`aspect-[3/4]`, `rounded-t-full rounded-b-[4px]`, `w-[264px] sm:w-[296px]`, `overflow-hidden`, `.editorial-arch-shadow`, `CLS = 0`):
  * **Revelado Analógico (*Darkroom*) y Micro-Paralaje GPU:** `editorialAssets.coupleCameoPhoto` (`couple-cameo-photo.webp`, `alt` descriptivo, `loading="lazy"`, `decoding="async"`, con respaldo editorial en papel crema) aplica un micro-paralaje vertical ligado al scroll (`useScroll` + `useTransform` en rango `['-4%', '4%']`, sobrecarga `scale-[1.09]` evitando huecos en los bordes del arco) y una transición analógica de entrada (`whileInView`, `viewport={{ once: true, amount: 0.4 }}`, `opacity: 0.88 → 1`, `scale: 1.05 → 1`, `1.25s`, curva `[0.22, 1, 0.36, 1]`).
  * **Deslizamiento de Hoja de Papel Vegetal (`.editorial-vellum-veil`):** Una capa decorativa translúcida (`aria-hidden="true"`, `pointer-events-none`) en tonos crema `#F2ECE1` con destello diagonal suave se retira automáticamente hacia la derecha y arriba al entrar en pantalla (`x: '105%'`, `y: '-4%'`, `rotate: 3`, `opacity: 0`, `1.35s`), dejando la fotografía 100% limpia y nítida sin velos residuales.
  * **Doble Filete Interior en Oro Viejo:** Dos filetes arquitectónicos en arco (`inset-[8px]` en `border-[#E6D2A2]/55` e `inset-[13px]` en `border-[#E6D2A2]/25`, `.editorial-arch-hairline`, `aria-hidden="true"`, `pointer-events-none`) abrazan el encuadre fotográfico sobre el borgoña.
  * **Accesibilidad (`useReducedMotion()` y `forced-colors`):** Con `useReducedMotion() === true`, omite la hoja `.editorial-vellum-veil`, el paralaje y el escalado inicial para mostrar de inmediato la fotografía nítida; en `@media (forced-colors: active)`, oculta la hoja vegetal y adapta los bordes a `CanvasText`.

#### 6.3. Audio Ambiental Maestro (`wedding-theme.mp3`), Reproductor Flotante (*Polite Autoplay*) y Ciclo de Vida Móvil
* **Pista Ambiental Definitiva Optimizada:** `src/assets/audio/wedding-theme.mp3` (canción definitiva elegida por los novios, optimizada a MP3 `128 kbps`, `44.1 kHz` estéreo, `~2:59` / `179s` en loop, `2,864.69 KB` / `2.73 MiB`, sin metadatos ID3 ni carátulas), importada estáticamente vía Vite en `GuestContext.tsx` sobre `HTMLAudioElement` nativo (sin dependencias externas extra como `howler`).
* **Protección de LCP y Desbloqueo Síncrono:** Configurada con `loop = true` y `preload = 'metadata'` para evitar la descarga completa del MP3 antes de la interacción del usuario. Al tocar el sello de cera (o `FloatingAudioPlayer`), `unlockAndPlayAudio()` ejecuta `audio.play()` sincrónicamente dentro del gesto del usuario y realiza un *fade-in* gradual de volumen (`0 -> 0.45` en `~1.2s`, con resguardo `try/catch` para Safari iOS donde `audio.volume` es de solo lectura).
* **Ciclo de Vida Móvil y Resiliencia:** Escucha `visibilitychange` (`document.hidden === true`) y `pagehide` para pausar limpiamente el audio cuando el invitado minimiza el navegador o vuelve a WhatsApp; sincroniza `isPlaying` con eventos nativos `play`, `pause` y `ended`, y captura cualquier rechazo de promesa de `audio.play()` manteniendo `isPlaying = false` sin errores en consola.
* **Invariante tras Recarga:** Dado que los navegadores móviles reinician el permiso del `AudioContext` al recargar la página, `audioUnlocked` e `isPlaying` **siempre inician en `false`** al montar la aplicación y **nunca se restauran desde `sessionStorage`**, evitando falsos estados activos.
* **Control Accesible (`FloatingAudioPlayer`):** Botón flotante inferior derecho (`bg-cream/95 text-espresso`, `aria-pressed={isPlaying}`, `aria-label` dinámico y ecualizador respetuoso de `prefers-reduced-motion`) que permite pausar o reanudar en cualquier momento conforme a WCAG 1.4.2.

#### 6.4. Configuración Centralizada Real (`src/config/eventDetails.ts`) y Secciones Editoriales Táctiles
* **Fuente Única Real (`src/config/eventDetails.ts`):** Centraliza con tipado estricto los datos reales aprobados por Montse & Gerardo:
  * **Protocolo y Bienvenida (`HeroSection`, `ParentsTributeSection`):** Dedicatoria real (*"Entre tantos caminos, la vida nos permitió encontrarnos. Hoy elegimos caminar juntos para siempre."*), bendición de padres (*"Con la bendición de Dios y el amor eterno de nuestros padres"*), Padres de la Novia (Erika Berenice Limas Camacho y Juan Ignacio Alvarado Barajas), Padres del Novio (María Carolina Vélez Martínez y Gerardo Ramón Martínez Díaz † con subtítulo conmemorativo *"Siempre presente en nuestros corazones."*) y campo opcional `godparents` (`[]`, omitido del DOM hasta confirmar nombres).
  * **Recinto Único Consolidado (`VenueSection`):** **Jardín Alma** (`Begonias 10, Atlacomulco, 62560 Jiutepec, Mor.`) con enlace real de Google Maps (`Ver en mapa`) y bloque de momentos aislado por Tier: Tier A muestra Ceremonia Civil (Viernes 16 de Julio · 18:00 hrs) y Ceremonia Religiosa y Recepción (Sábado 17 de Julio · 13:30 hrs); Tier B y vista genérica muestran únicamente el Sábado 17.
  * **Itinerario Real (`ItinerarySection`):** Horas verticales (`.editorial-vertical-time`) y divisores `.editorial-debossed-rule-y` cargando Viernes 16 (solo Tier A: `18:00 hrs` Ceremonia Civil) y Sábado 17 (Universal: `13:30` Cita de Invitados, `14:00` Ceremonia Religiosa, `15:00` Cóctel de Bienvenida, `16:00` Banquete, `17:00` Inicio de la Fiesta). `CountdownBand` apunta a `2027-07-17T14:00:00`.
  * **Doble Código de Vestimenta por Tier y Nota Solo Adultos (`DressCodeSection`):**
    * **Tier A exclusivamente:** **Boda Civil · Cocktail** (Mujeres: Vestido corto, Caballeros: Traje, 5 muestras de tonos neutros y cálidos en tokens Tailwind/CSS: Arena, Camel, Terracota Suave, Taupe y Espresso, más enlace subrayado `Ver ideas` hacia `https://pin.it/acHfyfRiT`), seguido con divisor editorial de **Boda Religiosa · Formal**.
    * **Universal (único bloque en DOM para Tier B y vista genérica):** **Boda Religiosa · Formal** (Mujeres: Vestido largo, Caballeros: Traje, 5 muestras en tonos pastel: Rosa Empolvado, Lavanda, Azul Polvo, Salvia Pastel y Durazno con `border-divider/80` y `forced-color-adjust: none`, más enlace subrayado `Ver ideas` hacia `https://pin.it/3UI6ASAqb`).
    * **Reserva y Política Solo Adultos:** Reserva de tonos blanco y marfil para la novia y bloque editorial **Solo Adultos** con la redacción aprobada.
  * **Hospedaje Aislado por Tier (`LodgingSection`):** **Hotel Alma Boutique** (Jiutepec, Morelos — Hotel Sede exclusivo Tier A, ausente del DOM en Tier B/genérico, con enlace editorial subrayado `1px` **"Reservar por WhatsApp"** hacia `https://wa.me/message/PO63KQ22FUESM1?src=qr`) y **Hostería Las Quintas Cuernavaca** (Cuernavaca, Morelos — Hotel con Convenio para Tier B/Participación/genérico, con bloque sobrio del código **`B17MYG`** y botón subrayado `"Copiar código"` con feedback `aria-live="polite"` y toast, lista editorial con los 4 beneficios del convenio, enlaces telefónicos `tel:+527773491957` / `tel:+527771359048` y enlace subrayado hacia `https://hosterialasquintas.com.mx`).
  * **Mesa de Regalos y Datos Bancarios (`GiftsSection`):** Textos reales de apertura y cierre, enlaces subrayados a **Liverpool** (`60094549`) y **El Palacio de Hierro** (`5005848`) —sin Amazon— y modal `EditorialModal` con datos reales de **Santander** (Beneficiario: José Gerardo Martínez Vélez, CLABE `014180566171568708`, Número de cuenta `56617156870`) y botones subrayados `Copiar CLABE` / `Copiar cuenta` con feedback toast accesible.
  * **RSVP y WhatsApp Real (`RsvpSection`, `whatsappService.ts`):** Fecha límite visible *"Confirmar antes del 1 de julio, 2027"* y enlaces `https://wa.me/525525764101?...` (`+52 55 2576 4101`).
* **Infraestructura Común y Dirección Editorial sin Chrome Web (`src/components/common/` y `src/utils/clipboard.ts`):**
  * `EditorialNav`: Sin barra horizontal fija superior; un único botón minimalista flotante en la esquina superior derecha (`top-4 right-4`, píldora `bg-cream/95` con `.editorial-cotton-paper`, `border-divider/90`, `M & G | Índice`) que despliega un índice vertical limpio y accesible (incluyendo `#bendicion`, `#cuenta-regresiva`, `#ubicacion`, `#itinerario`, `#vestimenta`, `#hospedaje`, `#regalos`, `#rsvp`; cierre con `Escape`, clic fuera o al navegar).
  * `EditorialModal`: Modal reutilizable de tarjeta de papelería editorial sobre `<dialog>` nativo (`showModal()`, `closedby="any"` + fallback Safari, `overscroll-behavior: contain`, `returnValue = ''`) revestido con `botanical-card-frame.webp`, doble filete `1px`, encabezado centrado con `<h1>` en `Pinyon Script`, filete vertical fino y botón de cierre `X` minimalista (`min-w-[44px] min-h-[44px]`), heredado por `GuestLookupModal` y el modal de Datos Bancarios Santander.
  * `ToastProvider`: Notificaciones editoriales accesibles (`role="status"`, `aria-live="polite"`, pausa de auto-cierre bajo foco/hover y promoción al *Top Layer* mediante `popover="manual"`).
  * `copyToClipboard` (`src/utils/clipboard.ts`): Copiado seguro con `navigator.clipboard.writeText` y fallback compatible con Safari iOS.
* **Aislamiento Estricto de Tier (Zero Information Leak):** En vistas Tier B (`/?guest=invitado-b`) y genérica (`/`), el DOM (`innerText` e `innerHTML`) mantiene **0 referencias** a Viernes, 16 de Julio, Boda Civil, Cocktail, enlace Pinterest `acHfyfRiT`, Hotel Alma Boutique ni su enlace de WhatsApp Business (`PO63KQ22FUESM1`).
* **Pendientes Reales Restantes (a integrar conforme los novios confirmen):**
  1. Nombres finales de **padrinos** (`protocol.godparents`).
  2. **Fotografías formales** finales de la sesión de los novios.

#### 6.5. Motor RSVP en Cloud Firestore (`RsvpSection`), Tarjeta de Participación y Experiencia Concierge (Fase 3A)
1. **Resolución Asíncrona sin Bloquear LCP (`src/config/firebase.ts`, `GuestContext.tsx`, `GuestLookupModal.tsx`):**
   * `src/config/firebase.ts` inicializa `firebase/app` y `firebase/firestore/lite` de forma perezosa (`getFirestoreDb()`) únicamente cuando existen las 6 variables `VITE_FIREBASE_*`, protegiendo el primer pintado del sobre C00 y la portada.
   * `fetchGuestBySlug(rawSlug)` normaliza el slug y consulta un único documento (`getDoc(doc(db, 'invitados', slug))`) en Firestore; si Firebase no está configurado en `import.meta.env.DEV`, usa el respaldo local `src/data/mockGuests.ts`. En producción sin configuración o ante un slug inexistente, retorna `null` manteniendo la vista segura Tier B genérica sin errores.
   * `GuestLookupModal` resuelve códigos asíncronamente, actualiza la URL con `window.history.replaceState` y nunca expone el catálogo de invitados.
2. **Tarjeta Editorial de Participación (`tipoInvitacion === 'participacion'`):**
   * Cuando `guest.tipoInvitacion === 'participacion'` (o `pasesAsignados === 0`), `#rsvp` omite el formulario, el selector de pases y la fecha límite, renderizando la tarjeta **"Participación de Boda"** con un botón Deep Burgundy que abre WhatsApp (`+52 55 2576 4101`) con un mensaje prellenado de buenos deseos (`buildParticipationWhatsAppUrl`).
3. **Formulario Nominal Blindado, UI Optimista y Concierge Post-Confirmación:**
   * Valida con Zod (`createRsvpSchema` / `createRsvpResponseSchema`) pases (`1..pasesAsignados`), nombres reales, `restricciones`, `correo` opcional y `cancionSugerida` opcional.
   * `submitRsvpResponse` ejecuta `updateDoc` con únicamente los 7 campos permitidos en `firestore.rules`, dispara opcionalmente un POST no bloqueante a `VITE_SHEETS_WEBHOOK_URL` y restringe `?rsvpTestError=1` estrictamente a `import.meta.env.DEV`.
   * En estado `'Confirmado'`, presenta las acciones subrayadas **"Agregar a mi calendario (.ics)"** (`src/utils/calendarIcs.ts`, 2 eventos para Tier A / 1 evento Sábado 17 para Tier B) y **"Descargar pase digital"** (`src/utils/digitalPass.ts`, PNG `1080×1500 px` en HTML5 Canvas puro aislado por Tier), junto con el despacho a WhatsApp y edición de respuesta.

---

### 7. Estrategia de Recordatorios y Mesa de Regalos

#### 7.1. Recordatorios Transaccionales (Resend)
* Plantillas de correo responsive con diseño editorial (mismos colores y tipografías).
* Envíos escalonados automatizados:
  * Recordatorio 1: 90 días antes del evento (Apertura formal de RSVP).
  * Recordatorio 2: 30 días antes del evento (Advertencia de fecha límite).
  * Recordatorio Final: 7 días antes de la fecha límite para evitar "platos fantasma".

#### 7.2. Mesa de Regalos & Transferencia Bancaria
* Enlaces directos a **Liverpool** (Número de evento `60094549`) y **El Palacio de Hierro** (Número de evento `5005848`).
* Modal interactivo "Datos Bancarios" (`EditorialModal`):
  * Presentación elegante de **Santander**, Beneficiario **José Gerardo Martínez Vélez**, **CLABE Interbancaria** (`014180566171568708`) y **Número de cuenta** (`56617156870`).
  * Botones subrayados editoriales `"Copiar CLABE"` y `"Copiar cuenta"` con feedback visual y notificación toast accesible.

---

### 8. Seguridad y Privacidad

1. **Aislamiento de Datos de Invitados:** Los datos de la lista de invitados no se deben empaquetar por completo en el bundle estático del frontend. La resolución del ID se hará mediante Firestore por ID unívoco (reglas de seguridad que impiden listado indiscriminado `allow list: if false; allow get: if true;`).
2. **Sanitización de Entradas:** Sanitización estricta de nombres y notas personales para prevenir Cross-Site Scripting (XSS).
3. **Validación de Límites en Servidor:** Las reglas de seguridad de Firestore impiden escrituras donde el array de asistentes exceda `pasesAsignados` o se modifiquen campos reservados para los novios.

---

### 9. Estructura de Archivos y Servicios en el Repositorio

```
.
├── .env.example                      # Plantilla de variables VITE_FIREBASE_* y VITE_SHEETS_WEBHOOK_URL (sin secretos)
├── firebase.json                     # Configuración mínima para despliegue de firestore.rules
├── firestore.rules                   # Reglas de seguridad Cloud Firestore para colección `invitados`
├── scripts/
│   └── sheetsSync.js                 # Google Apps Script V8: sync bidireccional Sheets <-> Firestore, doPost y Resend (Fase 3B)
├── src/
│   ├── assets/
│   │   ├── audio/
│   │   │   └── wedding-theme.mp3        # Pista ambiental definitiva (128 kbps, 44.1 kHz estéreo, 179s, 2.73 MiB, sin ID3) — GuestContext (preload="metadata")
│   │   └── images/                      # 11 assets raster .webp optimizados (0 B EXIF, cero SVG clipart) + 5 fallbacks editoriales
│   │       ├── cotton-paper-tile.webp       # Papel algodón 600g repetible sin costuras (512×512, 38.53 KB) — .editorial-cotton-paper (lazy)
│   │       ├── botanical-emboss-branch.webp # Ramas de olivo en blind embossing RGBA (480×720, 41.83 KB) — BlindEmbossMargins (lazy)
│   │       ├── envelope-texture.webp        # Papel algodón fino mate Verde Olivo (840×630, 23.81 KB) — WaxSealEntrance (eager/high)
│   │       ├── envelope-lining-olive.webp   # Forro interior botánico olivo (1200×900, 78.28 KB) — WaxSealEntrance (eager)
│   │       ├── wax-seal-burgundy.webp       # Sello de cera orgánico Deep Burgundy RGBA (320×320, 15.21 KB) — WaxSealEntrance (eager)
│   │       ├── vellum-overlay.webp          # Papel vegetal Warm Cream (800×1400, 20.24 KB) — WaxSealEntrance (eager/high)
│   │       ├── hero-couple-bw.webp          # Retrato vertical B&N de portada (1080×1350, 117.83 KB) — HeroSection (eager)
│   │       ├── countdown-relief-bg.webp     # Papel algodón Deep Burgundy (1440×1200, 57.01 KB) — CountdownBand y Footer (lazy)
│   │       ├── couple-cameo-photo.webp      # Retrato B&N del medallón (720×960, 38.54 KB) — ScratchCameo (lazy)
│   │       ├── editorial-divider-bw.webp    # Intermedio fotográfico B&N (1440×900, 89.07 KB) — EditorialPhotoDivider (lazy)
│   │       └── botanical-card-frame.webp    # Marco botánico Warm Cream (1000×1200, 19.07 KB) — RsvpSection y EditorialModal (lazy)
│   ├── components/
│   │   ├── editorial/                   # EditorialSurface, BlindEmbossMargins, WaxSealEntrance, HeroSection, PersonalNoteSection, ParentsTributeSection, CountdownBand, ScratchCameo, EditorialPhotoDivider, MonogramMG
│   │   ├── itinerary/                # ItinerarySection (cronograma real segmentado Viernes/Sábado)
│   │   ├── logistics/                # VenueSection (recinto único Jardín Alma) y LodgingSection (Hotel Alma Boutique Tier A / Hostería Las Quintas Tier B)
│   │   ├── dresscode/                # DressCodeSection (doble código de vestimenta Cocktail Tier A / Formal Universal con Pinterest y Solo Adultos)
│   │   ├── rsvp/                     # RsvpSection (Firestore + Zod + correo/canción + Participación + Concierge .ics/Pase) y GuestLookupModal
│   │   ├── gifts/                    # GiftsSection (Liverpool 60094549, Palacio 5005848 y modal Santander CLABE/Cuenta)
│   │   └── common/                   # FloatingAudioPlayer, ToastProvider, EditorialModal, EditorialNav
│   ├── config/
│   │   ├── editorialAssets.ts        # Manifiesto tipado de texturas/ilustraciones (Fase 1 y 2) con resolución y fallbacks
│   │   ├── eventDetails.ts           # Fuente única con datos reales del evento, protocolo, Jardín Alma, vestimenta dual, hospedaje, regalos, Santander y WhatsApp +52 55 2576 4101
│   │   └── firebase.ts               # Inicialización perezosa de Firebase App + Firestore Lite (VITE_FIREBASE_*)
│   ├── context/
│   │   └── GuestContext.tsx          # Estado global asíncrono (fetchGuestBySlug), apertura C00 y ciclo de vida de audio
│   ├── data/
│   │   └── mockGuests.ts             # Respaldo exclusivo de desarrollo (`import.meta.env.DEV`) sin Firebase configurado
│   ├── hooks/
│   │   └── useCountdown.ts           # Hook de cuenta regresiva a Julio 2027
│   ├── services/
│   │   ├── rsvpService.ts            # Lectura puntual `fetchGuestBySlug` y mutación `submitRsvpResponse` sobre Firestore `invitados/{id_slug}` + webhook opcional
│   │   └── whatsappService.ts        # Constructor y codificador de enlaces wa.me (confirmación, declinación, participación y ayuda)
│   ├── types/
│   │   ├── guest.ts                  # Re-exportación del contrato unificado de `rsvp.ts`
│   │   └── rsvp.ts                   # Contrato 1:1 de colección `invitados`, esquemas Zod y validación nominal "Cero Platos Fantasma"
│   └── utils/
│       ├── calendarIcs.ts            # Generador puro RFC 5545 (.ics) con aislamiento Tier A vs Tier B
│       ├── clipboard.ts              # Utilidad copyToClipboard con fallback para Safari iOS
│       ├── digitalPass.ts            # Generador HTML5 Canvas puro de Pase Digital PNG (1080×1500 px)
│       └── sanitize.ts               # Sanitización anti-XSS y normalización de entradas de texto
├── agents.md                         # Reglas maestras para agentes de IA
├── especificaciones_tecnicas.md       # Documento formal de arquitectura y especificaciones
└── package.json
```

---

## 10. Estado de Implementación Concierge y Roadmap Restante (Fase 3A, 3B y Fase 4)

A continuación se documenta el estado de las mejoras de alto impacto editorial y experiencia de invitado:

1. **Dedicatoria Secreta por Invitado (`notaPersonal`) [Implementado — Fase 3A]:**
   * **Componente:** `src/components/editorial/PersonalNoteSection.tsx` montado en `src/App.tsx` justo después de `HeroSection`.
   * **Comportamiento UI:** Si el documento en Firestore `invitados/{id_slug}` contiene `notaPersonal` (no vacío), renderiza una tarjeta íntima sobre papel algodón firmada `"— Montse & Gerardo"`. Si está vacío o en vista genérica, retorna `null` (cero nodos en DOM).

2. **Tarjeta Editorial de Participación (`tipoInvitacion: 'participacion'`) [Implementado — Fase 3A]:**
   * **Comportamiento UI:** Cuando `tipoInvitacion === 'participacion'` (o `pasesAsignados === 0`), `RsvpSection` reemplaza el formulario por la tarjeta **"Participación de Boda"** sin selector de pases ni fecha límite y con botón Deep Burgundy para enviar buenos deseos por WhatsApp (`+52 55 2576 4101`). En `firestore.rules`, las escrituras sobre estos registros están bloqueadas a nivel servidor.

3. **Experiencia Post-Confirmación Concierge (`.ics` por Tier y Pase Digital) [Implementado — Fase 3A]:**
   * **Calendario Dinámico (`src/utils/calendarIcs.ts`):** Genera `Boda-Montse-y-Gerardo.ics` (`America/Mexico_City`) con 2 eventos (Viernes 16 Ceremonia Civil + Sábado 17 Boda Montse & Gerardo) para Tier A, y exclusivamente 1 evento (Sábado 17) para Tier B.
   * **Pase Digital Editorial (`src/utils/digitalPass.ts`):** Genera y descarga `Pase-Boda-Montse-y-Gerardo.png` (`1080×1500 px`) en HTML5 `<canvas>` nativo sin librerías externas, respetando el aislamiento Tier A vs Tier B.

4. **"La Canción que No Puede Faltar" (`cancionSugerida`) y Correo Opcional (`correo`) [Implementado — Fase 3A]:**
   * Integrados en `RsvpSection.tsx`, validados con Zod (`<= 140` y `<= 120` caracteres), precargados al editar y persistidos en Firestore dentro de los 7 campos permitidos por `firestore.rules`.

5. **Sincronización Bidireccional Google Sheets ⇄ Firestore y Correos Opcionales con Resend (`scripts/sheetsSync.js` + `rsvpService.ts`) [Implementado — Fase 3B]:**
   * **Apps Script V8 sin librerías externas (`scripts/sheetsSync.js`):** Autenticación OAuth2 JWT RS256 vía `Utilities.computeRsaSha256Signature` + caché 50 min, credenciales exclusivamente en `Script Properties` (`FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, y opcionales `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `NOTIFY_COUPLES_EMAIL`).
   * **Protección de Confirmaciones y Fórmulas:** `syncSheetToFirestore()` usa `updateMask.fieldPaths` limitado a metadatos administrativos en documentos existentes (nunca sobreescribe respuestas RSVP); `pullConfirmationsFromFirestore()` y `doPost(e)` actualizan solo `H` (si hay correo) y `K..P` con sombreado sutil (`#EBF3E8` / `#F5EAEA`), **protegiendo intacta la columna `J` (`enlacePersonal`)**.
   * **Webhook CORS-Safe con Lectura Autoritativa:** `rsvpService.ts` envía `{ slug }` con `Content-Type: text/plain;charset=utf-8` (`mode: 'no-cors'`, `keepalive: true`) evitando preflight `OPTIONS`; `doPost(e)` valida el slug, lee el documento autoritativo directo desde Firestore bajo `LockService.getScriptLock()` y dispara opcionalmente correos HTML editoriales vía Resend respetando el aislamiento estricto Tier A vs Tier B.

6. **Segunda Vida — Álbum Colaborativo del Evento [Futuro — Fase 4]:**
   * **Activación del Día del Evento:** Modo o ruta activable el día de la boda (**17 de Julio, 2027**) accesible desde el mismo enlace de invitación o códigos QR colocados en las mesas de recepción para subir fotos y videos espontáneos a un repositorio compartido privado de Montse & Gerardo.
