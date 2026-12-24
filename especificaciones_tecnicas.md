# ESPECIFICACIONES TÉCNICAS FORMALES
## Plataforma de Invitaciones Digitales de Alta Gama: Montserrat & Gerardo (2027)

---

### 1. Resumen Ejecutivo y Objetivos del Proyecto

El objetivo es diseñar y construir una **Single Page Application (SPA)** de experiencia editorial inmersiva (*Scrollytelling*) para la boda de **Montserrat & Gerardo**, con fechas programadas para:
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

  /* Tipografía sobre Papel Crema (contraste reforzado WCAG AA/AAA) */
  --text-primary: #2D231E;               /* Café espresso exclusivo para lectura sobre crema (13.03:1) */
  --text-secondary: #4A3D35;             /* Mocha reforzado de alto contraste WCAG AAA (8.89:1) */
  --text-muted: #5E4F46;                 /* Detalles, bordes de input y placeholders WCAG AA (6.66:1) */

  /* Protagonistas del Moodboard: Deep Burgundy, Olive Green y Bandas Editoriales */
  --accent-burgundy: #4F141C;            /* Bandas oscuras, eje itinerario, sello de cera, CTA RSVP y monograma M & G */
  --accent-burgundy-hover: #3E0E15;      /* Estado hover / velo de contraste */
  --accent-olive: #3C4224;               /* Estatus confirmados, badges y detalles botánicos */
  --surface-parchment: #EAE2D3;          /* Banda full-bleed Pergamino Cálido Suave (Dress Code) */
  --surface-sage-linen: #EBEDE6;         /* Banda full-bleed Lino Salvia Pálido (Mesa de Regalos) */
  --surface-olive-deep: #3D4433;         /* Banda full-bleed Verde Oliva Profundo (Hospedaje) */
  --accent-antique-gold: #E6D2A2;        /* Filetes y acentos en oro viejo sobre banda Verde Oliva */
  --accent-old-gold-line: #8C7248;       /* Filetes decorativos oro viejo sobrio sobre Lino Salvia */
  --surface-olive-envelope: #555F36;     /* Cuerpo y solapa del sobre de entrada C00 */
  --surface-olive-envelope-dark: #454E2B;/* Sombra de pliegue y relieve del sobre C00 */

  /* Canales RGB para opacidad nativa en Tailwind CSS v3 */
  --bg-cream-rgb: 242 236 225;
  --bg-cream-deep-rgb: 230 222 200;
  --bg-card-rgb: 250 247 241;
  --border-divider-rgb: 216 206 188;
  --text-espresso-rgb: 45 35 30;
  --text-mocha-rgb: 74 61 53;
  --text-muted-rgb: 94 79 70;
  --accent-burgundy-rgb: 79 20 28;
  --accent-burgundy-hover-rgb: 62 14 21;
  --accent-olive-rgb: 60 66 36;
  --surface-olive-envelope-rgb: 85 95 54;
  --surface-olive-envelope-dark-rgb: 69 78 43;
}
```

#### 3.2. Tipografía Editorial y Escala Accesible para Adultos Mayores
* **Display / Títulos:** `Cormorant Garamond` / `Playfair Display` (Serif editorial, pesos 400–600, `text-balance`). Nombres de padres/padrinos en `text-[1.45rem] sm:text-[1.65rem]`, fecha principal Hero en `text-lg sm:text-xl lg:text-[1.375rem]`, citas/notas en cursiva en `text-lg sm:text-[1.25rem] leading-[1.65]` y código de convenio `B17MYG` en `text-[2.125rem] sm:text-[2.375rem]`.
* **Acentos de Firma y Títulos Caligráficos:** `Pinyon Script` / `Alex Brush` (uso dosificado con tamaño legible para presbicia: `text-[3.25rem] sm:text-[3.75rem] md:text-[4.125rem]` con `leading-[1.12]` en títulos de sección y `text-[2.25rem] sm:text-[2.625rem]` en hitos del itinerario).
* **Cuerpo de Lectura, Datos Clave y Formularios (`Plus Jakarta Sans` / `Inter`, en `rem`):**
  * **Piso absoluto (`12px`):** Micro-etiquetas (`eyebrows`), unidades de cuenta regresiva y etiquetas de paleta en mínimo `text-xs sm:text-[0.8125rem]` (`12px–13px`), eliminando por completo textos de `9px`, `10px` u `11px` en todo el contenido de la invitación (excluyendo el sobre C00 ya aprobado).
  * **Cuerpo principal (`16px–17px`):** Párrafos, notas de vestimenta, política Solo Adultos, dirección de Jardín Alma, beneficios del convenio y mesa de regalos en `text-base sm:text-[1.0625rem]` con interlineado generoso `leading-[1.7]`.
  * **Datos clave y acciones (`15px–16px` / Enlaces editoriales `17px–18px`):** Horarios verticales del itinerario (`.editorial-vertical-time`), teléfonos (`777 349 1957`, `777 135 9048`), código `B17MYG`, números de evento (`60094549`, `5005848`), cuenta y CLABE de Santander permanecen en dígitos rectos (`not-italic tabular-nums`) junto con Pase Digital PNG (`src/utils/digitalPass.ts`) y botones primarios Deep Burgundy en `text-[0.9375rem] sm:text-base` (`min-h-[44px]` / `min-h-[48px]` en primarios). Todos los enlaces y acciones textuales editoriales (`VenueSection`, `ItinerarySection` si incorporara acciones textuales, `DressCodeSection`, `LodgingSection` y `GiftsSection`) comparten el patrón unificado `.editorial-action-link` y `.editorial-action-link-text` (`src/index.css`, soporte `forced-colors: active`) en **`Cormorant Garamond` cursiva (`17px–18px`, `1.0625rem` móvil / `1.125rem` en `sm:`+)** con subrayado fino `1px` siempre visible sobre el texto (`pb-0.5`), objetivo táctil `min-h-[44px]`, destino explícito, `aria-label` con *Label in Name* y **cero flechas ni íconos laterales**, armonizados por tinta de sección:
    * Verde Oliva profundo (`#3D4433`, hover `#2A3022`, `8.62:1` / `8.58:1`) en `Ubicación` y `Mesa de Regalos` (cero borgoña sobre Lino Salvia).
    * Borgoña profundo (`#4F141C`, `11.26:1` sobre `#EAE2D3`, hover `#3A0E14`, `border-burgundy/45`) en `Dress Code` (`Ver inspiración en Pinterest`) e `Itinerario`.
    * Oro Viejo (`#E6D2A2`, `6.80:1`, hover Crema `#F2ECE1` `8.62:1`) sobre banda Verde Oliva en `Hospedaje`.
  * **Formularios RSVP y Modales:** Todos los `<input>`, `<select>` y `<textarea>` en mínimo `text-base` (`16px`), etiquetas `<label>`/`<legend>` en `text-[0.8125rem] sm:text-sm` (`13px–14px`) y mensajes de error/ayuda/notificaciones en `text-[0.9375rem]` (`15px+`).
  * **Contraste Reforzado:** Sobre papel algodón `#F2ECE1`, se emplean `#2D231E` (`13.03:1`), `#4A3D35` (`8.89:1`) y `#5E4F46` (`6.66:1`) sin recurrir a negro puro `#000000`; sobre bandas Deep Burgundy `#4F141C`, la lectura principal usa crema `#F2ECE1` al `92%–100%` y textos secundarios al `90%`.

#### 3.3. Layout Editorial de Revista, Fotografía y Assets Raster (`src/assets/images/`)
* **Layout Editorial de Revista y Ritmo de Bandas Full-Bleed Sin Tarjetas (Desktop + Mobile):** Cada sección emplea bandas *full-bleed* sin cajas cerradas ni sombras de tarjeta, con alternancia estricta anti-navideña, tintas *letterpress* alternadas y numerales romanos `I`–`VI` en relieve en seco (**Crema `#F2ECE1`** en `Hero`/`Padres` → **Borgoña `#4F141C`** en `Cuenta Regresiva`/`Medallón` → **Crema `#F2ECE1`** en `Ubicación` [Oliva `I`] e `Itinerario` [Borgoña `II`] → **Pergamino Cálido Suave `#EAE2D3`** `.editorial-parchment-band` en `Dress Code` [Borgoña `III`] → **Verde Oliva Profundo `#3D4433`** `.editorial-olive-band` en `Hospedaje` [Crema `IV`] → **Lino Salvia Pálido `#EBEDE6`** `.editorial-sage-linen-band` en `Mesa de Regalos` [Oliva `V`, cero borgoña] → **Crema `#F2ECE1`** en `RSVP` [Borgoña `VI`] y carta final `ClosingLetterSection` (`#con-amor`, Borgoña) → **Borgoña `#4F141C`** en `Footer`), columna editorial contenida (`max-w-3xl` / `max-w-4xl`), ritmo vertical generoso (`py-20 md:py-28`) y filetes finos `1px`.
* Fotografía blanco y negro / sepia cálido con contraste editorial y grano sutil (`object-cover object-center`, sin deformaciones por `object-fill`).
* Monograma vectorial estilizado `M & G` en SVG puro escalable (`MonogramMG`).
* **Resolución Raster Exclusiva (`src/config/editorialAssets.ts`):** El manifiesto utiliza `import.meta.glob` sobre `src/assets/images/*.{avif,webp,jpg,jpeg,png}` respetando el orden de prioridad `.avif` > `.webp` > `.jpg` > `.jpeg` > `.png`. Si la carpeta está vacía o solo contiene algunos archivos (por ejemplo, `couple-cameo-photo.webp`), los componentes degradan limpiamente a un acabado tipográfico editorial con filetes `1px`, doble marco CSS y monograma `M & G` (omitiendo contenedores de ilustración vacíos hasta recibir el archivo real).
* **Assets Activos Actuales (15 raster `.webp` optimizados, `0 B` EXIF, todos bajo `targetMaxSizeKb`, cero SVG clipart):**
  1. `src/assets/images/cotton-paper-tile.webp` (`cottonPaperTile`, `512×512` / `1:1` RGB repetible sin costuras, `38.53 KB` <= `45 KB`) — Papel algodón artesanal 600g Warm Cream (`#F2ECE1`) aplicado vía `.editorial-cotton-paper` (`420px × 420px`, `repeat`) en `EditorialSurface` (`paper-ivory`, `letterpress-card`), panel tipográfico desktop de `HeroSection`, `EditorialModal`, `EditorialNav` y `FloatingAudioPlayer` (`lazy`, `async`).
  2. `src/assets/images/botanical-emboss-branch.webp` (`botanicalEmbossBranch`, `480×720` / `2:3` RGBA con máscara alfa de relieve, `41.83 KB` <= `45 KB`) — Ramas de olivo prensadas sin tinta (*blind embossing*) montadas por `BlindEmbossMargins` en márgenes laterales (`left-0` y `right-0 -scale-x-100`, `w-20 sm:w-32 md:w-44`, `aria-hidden="true"`, `pointer-events-none`) de `VenueSection`, `ItinerarySection` y `DressCodeSection` (`lazy`, `async`).
  3. `src/assets/images/envelope-texture.webp` (`envelopeTexture`, `840×630` / `4:3`, `23.81 KB` <= `75 KB`) — Papel algodón fino mate Verde Olivo (`#555F36`) en el bolsillo y solapa de `WaxSealEntrance` (`eager`, `sync`, `fetchPriority="high"`).
  4. `src/assets/images/envelope-lining-olive.webp` (`envelopeLiningOlive`, `1200×900` / `4:3`, `78.28 KB` <= `85 KB`) — Forro interior botánico tono sobre tono en Verde Olivo (peonías y olivo acuarelado) revelado al desplegar la solapa superior 3D (`eager`, `sync`).
  5. `src/assets/images/wax-seal-burgundy.webp` (`waxSealBurgundy`, `337×337` / `1:1` RGBA transparente, `14.26 KB` <= `45 KB`) — Sello de lacre artesanal orgánico Deep Burgundy con borde irregular y monograma `M & G` troquelado tono sobre tono unificado mediante import ES estático (deduplicado a un único archivo en `dist/assets/`) en **Sobre C00** (`WaxSealEntrance`, `eager`, `sync`, `fetchPriority="high"`, `.editorial-real-wax-seal-shadow`), **Portada Desktop** (`HeroSection`, `w-[82px] h-[82px] sm:w-[96px] sm:h-[96px]`, `decoding="async"`, `.editorial-wax-seal-on-paper`) y **Cierre / Footer** (`App.tsx`, `w-[72px] h-[72px] sm:w-[84px] sm:h-[84px]`, `loading="lazy"`, `decoding="async"`, `.editorial-wax-seal-on-dark`).
  5b. `src/assets/images/envelope-top-flap.webp` (`1920×1229`, `49.99 KB`), `src/assets/images/envelope-lower-body.webp` (`1920×1229`, `131.59 KB`) y `src/assets/images/envelope-top-lining.webp` (`1920×1229`, `18.61 KB`) — Las 3 capas fotográficas extendidas reales `1920×1229` del sobre de bienvenida C00 importadas estáticamente vía ES en `WaxSealEntrance` para cobertura full-bleed cover sin barras laterales en cualquier proporción (solapa superior y cuerpo inferior con relieves botánicos y fibra de algodón extendidos hasta ambos bordes de escritorio, abertura V transparente y centro completamente limpio sin sombra horneada, más forro interior crema en papel algodón).
  6. `src/assets/images/vellum-overlay.webp` (`vellumOverlay`, `800×1400` / `4:7`, `20.24 KB` <= `70 KB`) — Papel vegetal translúcido Warm Cream (`#F2ECE1`) en las hojas simétricas de `WaxSealEntrance` (`eager`, `sync`, `fetchPriority="high"`).
  7. `src/assets/images/hero-couple-bw.webp` (`heroCoupleBw`, `1080×1350` / `4:5`, `117.83 KB` <= `140 KB`) — Retrato vertical B&N de Montserrat y Gerardo a sangre en móvil y en lámina izquierda 50/50 en Desktop dentro de `HeroSection` (`eager`, `sync`, `object-cover object-top`).
  8. `src/assets/images/countdown-relief-bg.webp` (`countdownReliefBg`, `1440×1200` / `6:5`, `57.01 KB` <= `120 KB`) — Papel algodón Deep Burgundy (`#4F141C`) con velo `bg-burgundy/30` en `CountdownBand` y `<footer>` (`lazy`, `async`).
  9. `src/assets/images/couple-cameo-photo.webp` (`coupleCameoPhoto`, `720×960` / `3:4`, `38.54 KB` <= `130 KB`) — Retrato editorial B&N cálido de Montserrat y Gerardo en el marco abierto `4:5` de `ScratchCameo` (`lazy`, `async`, `object-cover object-[50%_30%]`, `.editorial-fineart-photo-warm`).
  10. `src/assets/images/editorial-divider-bw.webp` (`editorialDividerBw`, `1440×900` / `16:10`, `89.07 KB` <= `140 KB`) — Intermedio fotográfico B&N a sangre (`EditorialPhotoDivider`) insertado entre `ItinerarySection` y `DressCodeSection` (`lazy`, `async`, `object-cover object-[50%_32%]`).
  11. `src/assets/images/botanical-card-frame.webp` (`botanicalCardFrame`, `1000×1200` / `5:6`, `19.07 KB` <= `95 KB`) — Marco botánico olivo compuesto con `mix-blend-multiply` y velo `bg-card/15` sobre `.editorial-cotton-paper` en `RsvpSection` y `EditorialModal` (`lazy`, `async`).
  12. `src/assets/images/venue-chapel-sketch.webp` (`venueChapelSketch`, `1080×720` / `3:2`, `129.14 KiB` / `132.24 kB` <= `140 KB`) — Ilustración arquitectónica de la capilla de piedra rodeada de palmeras y flores (punto blanco normalizado a `#FFFFFF`, `0 B` EXIF) integrada en flujo abierto dentro de `VenueSection` (`max-w-[440px] sm:max-w-[540px] mx-auto`, `loading="lazy"`, `decoding="async"`, dimensiones explícitas `1080×720` para `CLS = 0`), revelada gradualmente desde difuminado hacia nitidez mediante crossfade GPU de `3.8 s` (`[0.37, 0, 0.63, 1]`, `once: true`, `amount: 0.2`) con `.editorial-venue-sketch-layer` (`mix-blend-mode: multiply`, máscara de bordes `2.5%`) + `.editorial-venue-sketch-blur` (`filter: blur(8px)` estático + `scale(1.04)` + máscara `5%`) sobre `<figure>` sin stacking context aislante y `.editorial-blend-passthrough` (`z-index: auto`) en `EditorialSurface`, degradando limpia en `prefers-reduced-motion: reduce` y `@media (forced-colors: active)`.
  * Las 5 claves opcionales restantes (`heroFrameOrnament`, `venueEngraving`, `itineraryCurtains`, `dressCodeSketch`, `logisticsStamp`) operan con fallbacks tipográficos/CSS/SVG minimalistas sin contenedores vacíos.
* **Sistema de Acabados Táctiles de Imprenta (`src/index.css`):**
  * **`.editorial-cotton-paper`, `.editorial-parchment-band`, `.editorial-sage-linen-band` y `.editorial-olive-band`:** Superficies full-bleed reutilizando `cotton-paper-tile.webp` (`420px × 420px`, `0 KB` adicionales): papel algodón crema `#F2ECE1` (`paper-ivory`), **Pergamino Cálido Suave** (`parchment`, `#F7F4ED` + `cotton-paper-tile.webp` en `background-blend-mode: multiply` aterrizando en `~#EAE2D3` con fibra táctil 100% nítida, contraste Espresso `11.90:1`, Borgoña `11.26:1`, Mocha `8.12:1`) para `DressCodeSection`, **Lino Salvia Pálido** (`sage-linen`, `#F0F2EB` + `cotton-paper-tile.webp` desaturado en `::before` `mix-blend-mode: multiply` aterrizando en `~#EBEDE6`, contraste Espresso `12.98:1`, Mocha `8.85:1`, Oliva Profundo `8.58:1`, cero borgoña/rojo) para `GiftsSection`, y **Verde Oliva Profundo** (`olive-deep`, `#414836` + `cotton-paper-tile.webp` en `background-blend-mode: multiply` y capa `::before` en `soft-light` aterrizando en `~#3D4433`, contraste Crema `8.62:1`, Crema 90% `7.34:1`, Oro Viejo `#E6D2A2` `6.80:1`) para `LodgingSection`. Todas degradan limpiamente a `Canvas`/`CanvasText` en `@media (forced-colors: active)`.
  * **`.editorial-letterpress`, `.editorial-letterpress-on-light` y `.editorial-letterpress-on-dark`:** Presión en bajorrelieve nítida `1px` (sin desenfoque) para subtítulos/etiquetas (`.editorial-letterpress`) y títulos principales `Pinyon Script` en tinta alternada: Oliva `#3D4433` en `Ubicación` (`8.62:1`) y `Mesa de Regalos` (`8.58:1`), Borgoña `#4F141C` en `Itinerario` (`12.32:1`), `Dress Code` (`11.26:1`) y `RSVP` (`12.32:1`), y Crema `#F2ECE1` en `Hospedaje` (`8.62:1`).
  * **Numerales Romanos en Relieve en Seco (`EditorialRomanNumeral`, `I`–`VI`):** `.editorial-roman-emboss-light`, `.editorial-roman-emboss-parchment`, `.editorial-roman-emboss-sage` y `.editorial-roman-emboss-olive` (`aria-hidden="true"`, `pointer-events-none`, `select-none`) ubicados en **flujo normal sobre cada encabezado** (`2.5rem`/`40px` móvil y `3rem`/`48px` en `sm:`+, `line-height: 1`, `letter-spacing: 0.14em`, `0px` de solapamiento), calibrados al tono de cada papel y ocultos en `@media (forced-colors: active)`.
  * **`.editorial-engraving`:** Grabado/termografía con micro-relieve para encabezados caligráficos `Pinyon Script` (`text-shadow: 0 1px 1px rgba(45, 35, 30, 0.16), 0 0.5px 0 rgba(255, 255, 255, 0.45)`).
  * **`.editorial-debossed-rule-x` / `.editorial-debossed-rule-y`:** Filetes divisores de `1px` en `#CBBFA9` con brillo adyacente `1px` en `rgba(255, 255, 255, 0.78)` simulando cuño seco sobre el algodón (`background-color: CanvasText` en Forced Colors Mode).
  * **`.editorial-foil-gold`:** Acabado metálico *Hot Stamping* Oro Viejo (`color: #E6D2A2` fallback sólido >= `9.6:1` sobre `#4F141C`, más gradiente `135deg var(--in-oklab)` `#CFAF77 -> #F5E7C6 -> #B69358 -> #EBD9B3` con `background-clip: text` condicionado con `@supports` y `drop-shadow(0 1px 1px rgba(24, 5, 8, 0.45))`), restringido estrictamente a superficies Deep Burgundy (`CountdownBand` y variantes legacy de `MonogramMG`). Nunca se aplica sobre crema `#F2ECE1`.
  * **`.editorial-swatch-tactile`:** Acabado físico mate de papel algodón teñido / lino para las muestras circulares de `DressCodeSection` (`cotton-paper-tile.webp` `130px × 130px` en `::before` con `mix-blend-mode: multiply` `opacity: 0.62`, micro-profundidad radial mate en `::after`, borde troquelado `inset`/`drop` suave y `forced-color-adjust: none`; en `@media (forced-colors: active)` desactiva pseudo-elementos y aplica `1px solid CanvasText`, `0 KB` adicionales).
  * **`.editorial-wax-seal-on-paper` / `.editorial-wax-seal-on-dark`:** Sombras de contacto calibradas por superficie para `wax-seal-burgundy.webp` en portada sobre papel algodón crema (`rgba(45, 35, 30, 0.24)` / `0.12`) y en el cierre sobre banda oscura Deep Burgundy (micro-luz superior `rgba(242, 236, 225, 0.14)` + sombra profunda `rgba(18, 4, 7, 0.56)` / `0.38`), desactivadas (`filter: none`) en `@media (forced-colors: active)`.
  * **`.editorial-seal-sheen` (Sobre C00):** Señalización táctil orgánica 100% GPU (`transform`, `opacity`, `0 KB` de activos nuevos, sin anillos circulares perimetrales) para indicar interactividad del sello de lacre: aplica `mask-image` / `-webkit-mask-image: url('./assets/images/wax-seal-burgundy.webp')` (`contain`, centrado) para que un haz especular diagonal cálido y suave en `::after` (`linear-gradient(115deg, transparent 28%, rgba(250, 243, 224, 0.38) 46%, rgba(230, 210, 162, 0.48) 54%, transparent 72%)`) recorra estrictamente la silueta irregular de la cera en cadencia pausada de `5.8s` con `animation-delay: 0.6s` (`~2.2s` de recorrido sedoso `ease-in-out` de `0%` a `38%` + `~3.6s` de reposo limpio de `38%` a `100%`). Se desmonta de inmediato al iniciar la apertura (`isOpening === true`) y se desactiva en `@media (prefers-reduced-motion: reduce)` y `@media (forced-colors: active)` (conservando foco sólido visible en `.editorial-seal-button:focus-visible`).
  * **`.editorial-venue-sketch-layer`, `.editorial-venue-sketch-blur` + `.editorial-blend-passthrough` (`VenueSection`):** Fusión orgánica y aparición difuminada gradual de la capilla (`venue-chapel-sketch.webp`, `0 KB` extra, sin animar `filter: blur()`) sobre `.editorial-cotton-paper` mediante crossfade GPU en un solo sentido (`useInView(..., { once: true, amount: 0.2 })`, `3.8 s`, `[0.37, 0, 0.63, 1]`): la capa nítida (`.editorial-venue-sketch-layer`: `mix-blend-mode: multiply` + máscara perimetral `2.5%`) anima `opacity: 0 → 1, scale: 1.02 → 1` con `delay: 0.35 s`, mientras la capa decorativa `.editorial-venue-sketch-blur` (`filter: blur(8px)` estático, `scale(1.04)`, máscara perimetral `5%`) realiza un barrido suave `opacity: [0, 0.55, 0]` (`times: [0, 0.32, 1]`) y se desmonta al concluir evitando doble oscurecimiento. Tanto `.editorial-blend-passthrough` (`z-index: auto` sin `@layer`) como un `<figure>` sin `opacity < 1`, `transform`, `mask-image` ni `z-index` garantizan cero stacking context aislante; bajo `prefers-reduced-motion: reduce` renderiza nítida desde el primer frame y en `@media (forced-colors: active)` oculta la capa difuminada y resetea `mix-blend-mode: normal` y `mask-image: none`.
  * **Sección Final «Con amor, los novios» (`ClosingLetterSection.tsx`, `#con-amor`):** Bloque editorial de cierre montado en `src/App.tsx` inmediatamente después de `RsvpSection` y antes del `<footer>` sobre `EditorialSurface` variante `paper-ivory` (`border-t-0`, `max-w-[36rem] mx-auto text-center`, `py-16 sm:py-24`, cero tarjetas). Reutiliza `Pinyon Script` (`font-script`) para el encabezado (`Con amor, los novios`, `text-[2.125rem] sm:text-[2.75rem]`, borgoña `#4F141C`) y firma (`Montserrat & Gerardo`, `text-[2rem] sm:text-[2.5rem]`, `#4F141C`), filete fino `1px` en oro viejo (`bg-old-gold/65`), y `Cormorant Garamond` cursiva (`text-[1.125rem] sm:text-[1.25rem] leading-[1.8] text-[#3B302A]`, contraste `~10.9:1`) para los 4 párrafos centralizados en `EVENT_DETAILS.closingLetter`, con aislamiento estricto Tier A (`"este fin de semana"`) vs Tier B (`"nuestra celebración"`, `0` ocurrencias de `"fin de semana"` en `innerText` e `innerHTML`). Respeta `useReducedMotion()` con aparición pausada (`0.85s`).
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

#### 6.1. C00: Experiencia de Entrada Fotorrealista Full-Bleed Cover `1920×1229` (3 Capas `.webp` Extendidas + Sello Real `wax-seal-burgundy.webp`)
* **Escenario Cover Full-Bleed Sin Barras Laterales (`.editorial-envelope-cover-stage`) y Ciclo de Vida en Memoria:** Capa de bienvenida de borde a borde (`fixed inset-0 z-50 w-full h-[100dvh] overflow-hidden`, `role="dialog"`, `aria-modal="true"`) con respaldo oliva profundo mate (`#4B533A`, `.editorial-envelope-olive-backdrop`) mientras `<main>` y `<footer>` permanecen `inert`. El estado `isOpened` vive exclusivamente en memoria dentro de `GuestContext` (sin persistencia en `sessionStorage`), reapareciendo al recargar (`F5`). El contenedor del sobre mantiene la proporción exacta `1920 / 1229` cubriendo siempre el `100%` del viewport sin espacios ni barras laterales en móvil (`390×844`), ventana cuadrada (`960×960`) y escritorio (`1440×900`, `1920×1080`) mediante `width: max(100vw, calc(100dvh * 1920 / 1229)); height: max(100dvh, calc(100vw * 1229 / 1920)); flex-shrink: 0;`.
* **Ensamblaje de 3 Capas Fotográficas Extendidas (`1920×1229`, Cero SVG Botánicos Sintéticos):** Todas las capas se importan estáticamente vía ES (compatibilidad total con Vite y `VITE_BASE_PATH=/invitacion/`) y utilizan `absolute inset-0 w-full h-full object-fill`:
  * **Capa 1 (`z-0` — Interior):** Papel algodón crema cálido (`.editorial-cotton-paper`) visible únicamente a través de la abertura en V transparente de `envelope-lower-body.webp` al levantarse la solapa.
  * **Capa 2 (`z-10` — Cuerpo inferior):** `src/assets/images/envelope-lower-body.webp` (`1920×1229`) con pliegues diagonales, relieves botánicos y fibra fotográfica extendidos hasta ambos bordes de escritorio y centro completamente limpio (sin sombra horneada), reforzada sutilmente por `.editorial-envelope-desktop-tooth` (`.editorial-envelope-tooth-lower`, `cotton-paper-tile.webp` en `soft-light`, `opacity: 0.06` móvil / `0.14` en `md:`+, enmascarada al alfa de la capa).
  * **Capa 3 (`z-20` — Solapa superior móvil 3D + Sello adherido con bisagra `origin-top`):** Cara frontal (`backface-hidden`, sin `overflow-hidden`) con `src/assets/images/envelope-top-flap.webp` (`1920×1229`), refuerzo sutil de poro de algodón enmascarado (`.editorial-envelope-desktop-tooth` / `.editorial-envelope-tooth-top`) debajo del texto, bloque `PARA` + destinatario personalizado en `Pinyon Script` (`.editorial-envelope-letterpress`, `top-[10.5%] sm:top-[10%]`, ancho `w-[min(82vw,360px)]`, sin fecha ni textos operativos) y el botón nativo `<button type="button">` (`.editorial-seal-button`, `backface-hidden`) del sello real `src/assets/images/wax-seal-burgundy.webp` (`aria-label="Abrir invitación de Montserrat y Gerardo"`, anillo `focus-visible`) alineado píxel a píxel en `left-[49.96%] top-[54.52%] -translate-x-1/2 -translate-y-1/2 w-[14.04%] aspect-square` con sombra de contacto limpia (`.editorial-real-wax-seal-shadow`), destello especular enmascarado en cadencia pausada (`.editorial-seal-sheen`, `5.8s`, `delay 0.6s`, sin anillos perimetrales) y micro-respuesta táctil (`whileHover: scale 1.03`, `whileTap: scale 0.96`), permaneciendo sólido (`opacity: 1`) y subiendo físicamente adherido a la solapa al abrir; cara trasera (`backface-hidden`, alineación exacta `1920×1229`) con `src/assets/images/envelope-top-lining.webp` (forro interior crema en papel algodón).
* **Desbloqueo Síncrono de Audio ("Polite Autoplay Resolution"):** El toque/clic sobre el sello dispara sincrónicamente `unlockAndPlayAudio()` dentro del mismo evento de usuario antes de iniciar la apertura, desmonta de inmediato `.editorial-seal-sheen`, y bloquea dobles clics vía `isOpening`.
* **Coreografía Continua Sin Pausas Muertas de Apertura 3D Hacia Arriba (GPU-Only, `1.90 s` totales):**
  1. **Inicio (`0.00 s`):** Respuesta táctil inmediata (`whileTap: scale 0.96`), desbloqueo síncrono de `wedding-theme.mp3` y retiro instantáneo de `.editorial-seal-sheen`.
  2. **Apertura 3D de la solapa Euro-flap + sello adherido (`0.04 s – 1.49 s`, `delay: 0.04 s`, `duration: 1.45 s`, curva física pareja `[0.42, 0.02, 0.35, 1]`):** La solapa superior fotográfica gira hacia arriba en 3D con recorrido lento y visible entre `15°` y `90°` (`rotateX: 0deg → 104deg`, `transform-origin: top center`, `perspective: 1400px`, `transform-style: preserve-3d`, `-webkit-backface-visibility: hidden`), llevando el sello sólido (`opacity: 1`, `backface-hidden`) adherido a su cara frontal hasta desaparecer naturalmente tras cruzar `90°`, dejando al descubierto el centro liso de `envelope-lower-body.webp`, el forro crema real (`envelope-top-lining.webp`) y el interior de papel algodón.
  3. **Salida ágil del sobre y fondo oliva (`1.25 s – 1.90 s`, `delay: 1.25 s`, `duration: 0.65 s`, curva `[0.4, 0, 0.2, 1]`):** Solapada justo al cierre del giro para evitar cualquier pausa congelada sobre el triángulo crema, el sobre completo desciende suavemente (`y: '10vh'`, `opacity: 0`) sincronizado con la disolución del fondo oliva `#4B533A`, entregando `HeroSection` sin saltos y desmontándose limpiamente al concluir los `1.90 s` (`onAnimationComplete`, respaldo determinista `2150 ms` / `2.15 s`).
* **Accesibilidad:** Bajo `useReducedMotion()` (`prefers-reduced-motion: reduce`), omite `.editorial-seal-sheen`, el giro 3D y el desplazamiento vertical para ejecutar únicamente un fundido de opacidad suave (`0.35 s`, respaldo `480 ms`) preservando intacto el desbloqueo de audio; en `@media (forced-colors: active)`, oculta el destello y sombras, y conserva contorno sólido de foco visible (`outline: 2px solid Highlight`) en `.editorial-seal-button:focus-visible`.

#### 6.2. Portada Hero Fotográfica A Sangre, Banda Countdown en Deep Burgundy y Retrato Abierto con Enfoque Analógico (*Rack Focus*) de Doble Capa GPU (`ScratchCameo`)
* **Portada Editorial Fotográfica (`HeroSection`) y Cierre (`<footer>`):** `HeroSection` presenta `hero-couple-bw.webp` en B&N con encuadre limpio (`object-cover object-top`): en móvil (`< 768px`) a sangre completa (`100dvh`) con velos degradados suaves (`h-80 from-[#1A1311]/90 via-[#1A1311]/72` superior y `from-[#1A1311]/90 via-[#1A1311]/70` inferior), `pt-[5.5rem]` + `mt-1` (`32px` libres bajo la píldora superior `M & G | ÍNDICE`), piso `mb-7` (`28px` libres sobre `Montserrat`) y `pb-[4.5rem]` despejando `DESLIZAR` por encima de `MÚSICA ACTIVA`; en Desktop (`>= 768px`) como pliego asimétrico editorial 50/50 (fotografía vertical íntegra a la izquierda + portada tipográfica sobre Warm Cream `#F2ECE1` coronada por el sello de lacre real `wax-seal-burgundy.webp` en `w-[82px] h-[82px] sm:w-[96px] sm:h-[96px]` y sombra `.editorial-wax-seal-on-paper`, separación `md:mb-6` y equilibrada dentro del primer pantallazo `1440×900`). La portada sigue exactamente el orden: 1) frase de apertura (*"Entre tantos caminos, la vida nos permitió encontrarnos. Hoy elegimos caminar juntos para siempre."*, en `Cormorant Garamond` cursiva `text-[1.25rem] sm:text-[1.375rem] lg:text-[1.4375rem]` / `20px–23px` `leading-relaxed`, sin duplicarse en otras secciones), 2) **`Montserrat & Gerardo`** en `Pinyon Script` con el símbolo **`&`** renderizado en **`Cormorant Garamond` cursiva (`font-serif italic font-normal`, `text-[2.125rem] sm:text-[2.5rem] lg:text-[2.875rem] leading-[0.95] my-1`, crema/blanco en móvil y borgoña en escritorio)**, 3) bloque de fecha blindado por Tier (`Fin de semana de celebración` / `16 y 17 de julio de 2027` para Tier A; `Nuestra boda` / `17 de julio de 2027` para Tier B, Participación y vista genérica), 4) dedicatoria personalizada (`Con especial cariño para:` + `{guest.nombreMostrar}` o `Nuestros queridos invitados` en vista genérica), **sin conteo de pases reservados en portada** (reservado a `RsvpSection` y `digitalPass.ts`). El cierre (`<footer>` en `App.tsx` sobre Deep Burgundy `#4F141C`) reutiliza el mismo sello real `wax-seal-burgundy.webp` en `w-[72px] h-[72px] sm:w-[84px] sm:h-[84px]` (`loading="lazy"`) con `.editorial-wax-seal-on-dark` coronando **`Montserrat & Gerardo`** (igualmente con `&` en `Cormorant Garamond` cursiva `font-serif italic font-normal text-[0.78em] leading-none mx-[0.12em]`, al igual que la firma de `ClosingLetterSection` y el respaldo tipográfico de `ScratchCameo`, preservando espacios reales para `innerText` `"Montserrat & Gerardo"`) y la fecha blindada por Tier.
* **Banda Oscura de Cuenta Regresiva (`CountdownBand`):** Construida sobre `EditorialSurface` variante `relief-dark` (**Deep Burgundy `#4F141C`**, contraste WCAG AA `12.32:1` con texto `#F2ECE1`), muestra Días, Horas, Minutos y Segundos con `tabular-nums` apuntando al 17 de Julio de 2027 sin filtrar datos del Viernes a invitados Tier B.
* **Retrato Editorial Abierto `4:5` con Filete Oro Viejo y Enfoque Analógico Automático Puro (*Rack Focus*) de Doble Capa GPU (`ScratchCameo`):** Integrado debajo de la frase emotiva de `CountdownBand` sobre la banda Deep Burgundy como un `<figure ref={containerRef}>` con `position: relative` (`w-full max-w-[290px] sm:max-w-[340px] mx-auto`, recto a `0°`, `p-2.5 sm:p-3 border border-[#E6D2A2]/40 bg-transparent`, sin relleno crema, sin arco, sin botón, sin marcas de visor, sin texto instructivo ni pie de foto duplicado, `CLS = 0`):
  * **Arquitectura de Doble Capa GPU (`0 KB` extra, cero animación de `filter: blur()`):** Reutiliza `couple-cameo-photo.webp` (`720×960`, `alt` descriptivo, `loading="lazy"`, `decoding="async"`, con respaldo `.editorial-cameo-placeholder` + `MonogramMG`) en `aspect-[4/5]` sobre `#350D13` con `.editorial-portrait-shadow` y encuadre `object-cover object-[50%_30%]`: la capa base nítida (`.editorial-fineart-photo-warm`) asienta suavemente su escala (`1.035 → 1` en `4.5 s`, `[0.37, 0, 0.63, 1]`), mientras la capa superior desenfocada aplica `.editorial-rackfocus-blur-layer` de forma estática (`filter: sepia(0.14) contrast(1.03) brightness(0.95) blur(11px)` + `transform: scale(1.08)`) y disuelve únicamente `opacity: 1 → 0` en GPU (`4.5 s`, `[0.37, 0, 0.63, 1]`) antes de desmontarse vía `AnimatePresence`.
  * **Disparo Temprano Coordinado desde `CountdownBand` en Un Solo Sentido:** El contenedor principal de `CountdownBand` observa su entrada con `useInView(bandRef, { once: true, amount: 0.2 })` y entrega `shouldReveal={isBandInView}` a `ScratchCameo` (con respaldo interno `useInView(containerRef, { once: true, amount: 0.15 })` si se omite la prop). Apenas la Cuenta Regresiva aparece en pantalla, sostiene una pausa mínima de **`0.15 s` (`150 ms`)** (con limpieza vía `clearTimeout`) y dispara automáticamente la transición pareja de `4.5 s`; una vez completada (`isFocused === true`), permanece 100% nítida aunque el usuario suba y vuelva a bajar el scroll.
  * **Accesibilidad (`useReducedMotion()` y `forced-colors`):** Con `useReducedMotion() === true`, inicia 100% enfocada y nítida desde el inicio (sin capa desenfocada ni temporizador); en `@media (forced-colors: active)`, oculta `.editorial-rackfocus-blur-layer`, elimina filtro y sombra, y adapta `.editorial-portrait-frame` a `CanvasText`.

#### 6.3. Audio Ambiental Maestro (`wedding-theme.mp3`), Reproductor Flotante (*Polite Autoplay*) y Ciclo de Vida Móvil
* **Pista Ambiental Definitiva Optimizada:** `src/assets/audio/wedding-theme.mp3` (canción definitiva elegida por los novios, optimizada a MP3 `128 kbps`, `44.1 kHz` estéreo, `~3:36` / `216.1s` en loop con `fade-in` de `2s` y `fade-out` de `2.5s`, `3,459.07 kB` / `3.30 MiB`, sin metadatos ni carátulas incrustadas), importada estáticamente vía Vite en `GuestContext.tsx` sobre `HTMLAudioElement` nativo (sin dependencias externas extra como `howler`).
* **Protección de LCP y Desbloqueo Síncrono:** Configurada con `loop = true` y `preload = 'metadata'` para evitar la descarga completa del MP3 antes de la interacción del usuario. Al tocar el sello de cera (o `FloatingAudioPlayer`), `unlockAndPlayAudio()` ejecuta `audio.play()` sincrónicamente dentro del gesto del usuario y realiza un *fade-in* gradual de volumen (`0 -> 0.45` en `~1.2s`, con resguardo `try/catch` para Safari iOS donde `audio.volume` es de solo lectura).
* **Ciclo de Vida Móvil y Resiliencia:** Escucha `visibilitychange` (`document.hidden === true`) y `pagehide` para pausar limpiamente el audio cuando el invitado minimiza el navegador o vuelve a WhatsApp; sincroniza `isPlaying` con eventos nativos `play`, `pause` y `ended`, y captura cualquier rechazo de promesa de `audio.play()` manteniendo `isPlaying = false` sin errores en consola.
* **Invariante tras Recarga:** Dado que los navegadores móviles reinician el permiso del `AudioContext` al recargar la página, `audioUnlocked` e `isPlaying` **siempre inician en `false`** al montar la aplicación y **nunca se restauran desde `sessionStorage`**, evitando falsos estados activos.
* **Control Accesible (`FloatingAudioPlayer`):** Botón flotante inferior derecho (`bg-cream/95 text-espresso`, `aria-pressed={isPlaying}`, `aria-label` dinámico y ecualizador respetuoso de `prefers-reduced-motion`) que permite pausar o reanudar en cualquier momento conforme a WCAG 1.4.2.

#### 6.4. Configuración Centralizada Real (`src/config/eventDetails.ts`) y Secciones Editoriales Táctiles
* **Fuente Única Real (`src/config/eventDetails.ts`):** Centraliza con tipado estricto los datos reales aprobados por Montserrat & Gerardo:
  * **Protocolo y Bienvenida (`HeroSection`, `ParentsTributeSection`):** Dedicatoria real (*"Entre tantos caminos, la vida nos permitió encontrarnos. Hoy elegimos caminar juntos para siempre."*, únicamente en `HeroSection`), bendición de padres (*"Con la bendición de Dios y el amor eterno de nuestros padres"*), Padres de la Novia (Erika Berenice Limas Camacho y Juan Ignacio Alvarado Barajas), Padres del Novio (María Carolina Vélez Martínez y Gerardo Ramón Martínez Díaz † con subtítulo conmemorativo *"Siempre presente en nuestros corazones."*) y subsección abierta **`Nuestros padrinos`** (`protocol.godparents`, separada por aire vertical y filete fino `1px` en oro viejo `#8C7248/55`, cero tarjetas, `grid-cols-1 md:grid-cols-3`, neutra para Tier A y Tier B) con la frase *"Quienes nos acompañan con su cariño y ejemplo en el camino del matrimonio."* y los tres pares oficiales: **Padrinos de velación** (Gabriela Hernández y Enrique Limas), **Padrinos de arras** (Esperanza Gutiérrez y Andrés Pompa) y **Padrinos de lazo** (Laura Domínguez y Jonathan Limas), en `Cormorant Garamond` recta `19px–20px` (`#2D231E`, contraste `13.03:1`) y micro-etiquetas `12px–13px` en verde oliva (`#3C4224`).
  * **Recinto Único Consolidado (`VenueSection`):** Composición abierta sobre papel algodón crema con rama de olivo SVG monolinea (`strokeWidth="0.9"`, `fill="none"`), filete vertical corto en oliva `#3D4433/35` y enlace editorial sin flechas **`Abrir ubicación en Google Maps`** (`.editorial-action-link` en `Cormorant Garamond` cursiva `17px–18px`, verde oliva `#3D4433` con subrayado fino `1px`) para **Jardín Alma** (`Begonias 10, Atlacomulco, 62560 Jiutepec, Mor.`), con momentos segmentados por Tier.
  * **Itinerario Real (`ItinerarySection`):** Sobre papel algodón crema con eje vertical cronológico asimétrico en **borgoña profundo** (`#4F141C`), nodos romboidales, horas verticales (`.editorial-vertical-time`) y encabezados de día subrayados por filete `1px` borgoña tenue (sin enlaces ni botones textuales): Viernes 16 (solo Tier A: `6:00 p. m.` Ceremonia civil y `7:00 p. m.` **Icebreaker** — *"Un momento para convivir, brindar y disfrutar juntos antes del gran día."*) y Sábado 17 (Universal: `13:30` Cita de Invitados, `14:00` Ceremonia Religiosa, `15:00` Cóctel de Bienvenida, `16:00` Banquete, `17:00` Inicio de la Fiesta). `CountdownBand` apunta a `2027-07-17T14:00:00`.
  * **Dress Code por Tier y Nota Solo Adultos (`DressCodeSection`):**
    * **Superficie y título único:** Banda full-bleed **Pergamino Cálido Suave** (`.editorial-parchment-band` con fibra algodón en `background-blend-mode: multiply`, `BlindEmbossMargins surface="parchment"` en `mix-blend-multiply`) titulada únicamente **`Dress Code`** (sin `"Guía de estilo"` ni `"Código de vestimenta"`).
    * **Tier A exclusivamente:** **2 columnas abiertas** en escritorio (`md:grid-cols-2`, separadas por filete vertical `1px` en borgoña; apiladas en móvil) con **Boda civil** (`Etiqueta cocktail`, `Mujeres: vestido corto.`, `Caballeros: traje.`, 5 muestras circulares táctiles `.editorial-swatch-tactile` en `grid-cols-5` con etiquetas `>= 12px` en tonos neutros/cálidos — `Arena`, `Camel`, `Terracota Suave`, `Taupe`, `Espresso` — auditadas sin blanco ni azul marino, reserva de blanco y azul marino + enlace editorial sin flechas `Ver inspiración en Pinterest` vía `.editorial-action-link` en `Cormorant Garamond` cursiva `17px–18px` hacia `https://pin.it/acHfyfRiT`) y **Boda religiosa** (`Etiqueta formal`, `Mujeres: vestido largo.`, `Caballeros: traje formal.`, 5 muestras circulares táctiles en tonos pastel — `Rosa Empolvado`, `Lavanda`, `Azul Polvo`, `Salvia Pastel`, `Durazno` — auditadas sin blanco, marfil ni negro, reserva de blanco/marfil y negro + enlace editorial sin flechas `Ver inspiración en Pinterest` hacia `https://pin.it/3UI6ASAqb`).
    * **Tier B / Participación / Vista genérica (Zero Information Leak):** Columna centrada bajo `Dress Code` mostrando directamente **`Etiqueta formal`** (sin mencionar `Boda civil`, `Etiqueta cocktail`, `vestido corto`, `azul marino`, swatches de civil ni el encabezado `Boda religiosa`), con `Mujeres: vestido largo.`, `Caballeros: traje formal.`, sus 5 muestras circulares pastel, nota editorial de blanco/marfil y negro, y enlace sin flechas `Ver inspiración en Pinterest` (`.editorial-action-link`, `Cormorant Garamond` cursiva `17px–18px` con subrayado fino `1px`) hacia `https://pin.it/3UI6ASAqb` con `aria-label` seguro (`"Ver inspiración en Pinterest de etiqueta formal (se abre en una pestaña nueva)"`).
    * **Política Solo Adultos:** Conservada debajo del divisor fino con filete vertical izquierdo `2px` en borgoña profundo (`border-l-2 border-burgundy/55 pl-5 sm:pl-6 text-left`, sin fondo ni caja cerrada).
  * **Hospedaje Aislado por Tier (`LodgingSection`):** Banda full-bleed **Verde Oliva Profundo** (`.editorial-olive-band`, `#3D4433`, texto crema `#F2ECE1` y filetes/enlaces editoriales sin flechas `.editorial-action-link` en oro viejo `#E6D2A2`, flujo 100% abierto sin tarjetas): **Hotel Alma Boutique** (Jiutepec, Morelos — Hotel Sede exclusivo Tier A, ausente del DOM en Tier B/genérico, con enlace cursivo sin flechas **"Reservar por WhatsApp en Hotel Alma Boutique"** hacia `https://wa.me/message/PO63KQ22FUESM1?src=qr`) y **Hostería Las Quintas Cuernavaca** (Cuernavaca, Morelos — Tier B/Participación/genérico, con código protagonista recto **`B17MYG`** entre dos filetes horizontales finos en oro viejo y botón cursivo sin flechas `"Copiar código de descuento"` / `"Código copiado"`, lista abierta de 4 beneficios, teléfonos rectos subrayados `777 349 1957` / `777 135 9048` y enlace cursivo sin flechas **"Visitar sitio web de Hostería Las Quintas"** hacia `https://hosterialasquintas.com.mx`).
  * **Mesa de Regalos y Datos Bancarios (`GiftsSection`):** Banda full-bleed **Lino Salvia Pálido** (`.editorial-sage-linen-band`, numeral `V` en relieve en seco, título `Mesa de Regalos` en tinta verde oliva `#3D4433` con `.editorial-letterpress-on-light`, cero rojo/borgoña) con filas editoriales abiertas separadas por `1px` y enlaces editoriales sin flechas `.editorial-action-link` en verde oliva (**`Ver mesa en Liverpool`** con número recto `60094549` y **`Ver mesa en El Palacio de Hierro`** con número recto `5005848`) —sin Amazon—, seguido de divisor fino y bloque abierto de transferencia **Santander** (Beneficiario: José Gerardo Martínez Vélez, CLABE recta `014180566171568708`, Cuenta recta `56617156870`) diferenciado mediante filete vertical izquierdo `2px` en oro viejo (`#8C7248/65`) y acciones cursivas sin flechas `Copiar CLABE` / `Copiar cuenta` en verde oliva con feedback toast y `aria-live="polite"`.
  * **RSVP y WhatsApp Real (`RsvpSection`, `whatsappService.ts`):** Fecha límite visible *"Confirmar antes del 1 de julio, 2027"* y enlaces `https://wa.me/525525764101?...` (`+52 55 2576 4101`).
* **Infraestructura Común y Dirección Editorial sin Chrome Web (`src/components/common/` y `src/utils/clipboard.ts`):**
  * `EditorialNav`: Sin barra horizontal fija superior; un único botón minimalista flotante en la esquina superior derecha (`top-4 right-4`, píldora `bg-cream/95` con `.editorial-cotton-paper`, `border-divider/90`, `M & G | Índice`) que despliega un índice vertical limpio y accesible (incluyendo `#bendicion`, `#cuenta-regresiva`, `#ubicacion`, `#itinerario`, `#vestimenta`, `#hospedaje`, `#regalos`, `#rsvp`; cierre con `Escape`, clic fuera o al navegar).
  * `EditorialModal`: Modal reutilizable de tarjeta de papelería editorial sobre `<dialog>` nativo (`showModal()`, `closedby="any"` + fallback Safari, `overscroll-behavior: contain`, `returnValue = ''`) revestido con `botanical-card-frame.webp`, doble filete `1px`, encabezado centrado con `<h1>` en `Pinyon Script`, filete vertical fino y botón de cierre `X` minimalista (`min-w-[44px] min-h-[44px]`), heredado por `GuestLookupModal` y el modal de Datos Bancarios Santander.
  * `ToastProvider`: Notificaciones editoriales accesibles (`role="status"`, `aria-live="polite"`, pausa de auto-cierre bajo foco/hover y promoción al *Top Layer* mediante `popover="manual"`).
  * `copyToClipboard` (`src/utils/clipboard.ts`): Copiado seguro con `navigator.clipboard.writeText` y fallback compatible con Safari iOS.
* **Aislamiento Estricto de Tier (Zero Information Leak):** En vistas Tier B (`/?guest=invitado-b`) y genérica (`/`), el DOM (`innerText` e `innerHTML`) mantiene **0 referencias** a Viernes 16, 16 de julio, Ceremonia civil, Boda civil, Boda religiosa (en Dress Code), Icebreaker, Etiqueta cocktail, vestido corto, azul marino, enlace Pinterest `acHfyfRiT`, Hotel Alma Boutique ni su enlace de WhatsApp Business (`PO63KQ22FUESM1`).
* **Pendientes Reales Restantes (a integrar conforme los novios confirmen):**
  1. **Fotografías formales** finales de la sesión de los novios.

#### 6.5. Motor RSVP en Cloud Firestore (`RsvpSection`), Tarjeta de Participación y Experiencia Concierge (Fase 3A)
1. **Resolución Asíncrona sin Bloquear LCP (`src/config/firebase.ts`, `GuestContext.tsx`, `GuestLookupModal.tsx`):**
   * `src/config/firebase.ts` inicializa `firebase/app` y `firebase/firestore/lite` de forma perezosa (`getFirestoreDb()`) únicamente cuando existen las 6 variables `VITE_FIREBASE_*`, protegiendo el primer pintado del sobre C00 y la portada.
   * `fetchGuestBySlug(rawSlug)` normaliza el slug y consulta un único documento (`getDoc(doc(db, 'invitados', slug))`) en Firestore; si Firebase no está configurado en `import.meta.env.DEV`, usa el respaldo local `src/data/mockGuests.ts`. En producción sin configuración o ante un slug inexistente, retorna `null` manteniendo la vista segura Tier B genérica sin errores.
   * `GuestLookupModal` resuelve códigos asíncronamente, actualiza la URL con `window.history.replaceState` y nunca expone el catálogo de invitados.
2. **Tarjeta Editorial de Participación (`tipoInvitacion === 'participacion'`):**
   * Cuando `guest.tipoInvitacion === 'participacion'` (o `pasesAsignados === 0`), `#rsvp` omite el formulario, el selector de pases y la fecha límite, renderizando la tarjeta **"Participación de Boda"** con un botón Deep Burgundy que abre WhatsApp (`+52 55 2576 4101`) con un mensaje prellenado de buenos deseos (`buildParticipationWhatsAppUrl`).
3. **Formulario Nominal Blindado, UI Optimista y Concierge Post-Confirmación:**
   * Valida con Zod (`createRsvpSchema` / `createRsvpResponseSchema`) pases (`1..pasesAsignados`), nombres reales, `restricciones`, `cancionSugerida` opcional y `correo` opcional **exclusivo del flujo «Sí, asistiremos»** (`'Confirmado'`, sin `required`, formato validado únicamente cuando no está vacío); al seleccionar **«No podremos asistir»** (`'Declinado'`), el campo de correo se oculta/desmonta por completo, se limpian valor y errores previos y se envía `correo: ""` conforme a `firestore.rules` y `scripts/sheetsSync.js`.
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
│   │   │   └── wedding-theme.mp3        # Pista ambiental definitiva (128 kbps, 44.1 kHz estéreo, 216.1s, 3.30 MiB, fades 2s/2.5s) — GuestContext (preload="metadata")
│   │   └── images/                      # 11 assets raster .webp optimizados (0 B EXIF, cero SVG clipart) + 5 fallbacks editoriales
│   │       ├── cotton-paper-tile.webp       # Papel algodón 600g repetible sin costuras (512×512, 38.53 KB) — .editorial-cotton-paper (lazy)
│   │       ├── botanical-emboss-branch.webp # Ramas de olivo en blind embossing RGBA (480×720, 41.83 KB) — BlindEmbossMargins (lazy)
│   │       ├── envelope-texture.webp        # Papel algodón fino mate Verde Olivo (840×630, 23.81 KB) — WaxSealEntrance (eager/high)
│   │       ├── envelope-lining-olive.webp   # Forro interior botánico olivo (1200×900, 78.28 KB) — WaxSealEntrance (eager)
│   │       ├── wax-seal-burgundy.webp       # Sello de cera orgánico Deep Burgundy RGBA (337×337, 14.26 KB) — WaxSealEntrance (eager), HeroSection y Footer (lazy)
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
   * **Comportamiento UI:** Si el documento en Firestore `invitados/{id_slug}` contiene `notaPersonal` (no vacío), renderiza una tarjeta íntima sobre papel algodón encabezada por `"Nota personal"` (sin repetir el nombre del invitado mostrado al cierre del Hero) y firmada `"— Montserrat & Gerardo"`. Si está vacío o en vista genérica, retorna `null` (cero nodos en DOM).

2. **Tarjeta Editorial de Participación (`tipoInvitacion: 'participacion'`) [Implementado — Fase 3A]:**
   * **Comportamiento UI:** Cuando `tipoInvitacion === 'participacion'` (o `pasesAsignados === 0`), `RsvpSection` reemplaza el formulario por la tarjeta **"Participación de Boda"** sin selector de pases ni fecha límite y con botón Deep Burgundy para enviar buenos deseos por WhatsApp (`+52 55 2576 4101`). En `firestore.rules`, las escrituras sobre estos registros están bloqueadas a nivel servidor.

3. **Experiencia Post-Confirmación Concierge (`.ics` por Tier y Pase Digital) [Implementado — Fase 3A]:**
   * **Calendario Dinámico (`src/utils/calendarIcs.ts`):** Genera `Boda-Montserrat-y-Gerardo.ics` (`America/Mexico_City`) con 2 eventos (Viernes 16 `Ceremonia civil e Icebreaker — Montserrat & Gerardo` + Sábado 17 `Boda — Montserrat & Gerardo`) para Tier A, y exclusivamente 1 evento (Sábado 17) para Tier B.
   * **Pase Digital Editorial (`src/utils/digitalPass.ts`):** Genera y descarga `Pase-Boda-Montserrat-y-Gerardo.png` (`1080×1500 px`, encabezado `Montserrat & Gerardo` dibujado en 3 segmentos centrados con `ctx.measureText`: `Montserrat ` y ` Gerardo` en `Pinyon Script` `108px` y `&` en `Cormorant Garamond` cursiva `italic 400 84px`) en HTML5 `<canvas>` nativo sin librerías externas, respetando el aislamiento Tier A vs Tier B.

4. **"La Canción que No Puede Faltar" (`cancionSugerida`) y Correo Opcional (`correo`) [Implementado — Fase 3A]:**
   * Integrados en `RsvpSection.tsx` exclusivamente dentro del flujo **«Sí, asistiremos»** (`'Confirmado'`), validados con Zod (`<= 140` y `<= 120` caracteres; `correo` opcional sin `required` y validado solo si contiene texto), precargados al editar y persistidos en Firestore dentro de los 7 campos permitidos por `firestore.rules`. En el flujo **«No podremos asistir»** (`'Declinado'`), `correo` queda oculto/desmontado y se envía como cadena vacía (`""`) sin bloquear la declinación ni sobrescribir la columna `H` de Google Sheets.

5. **Sincronización Bidireccional Google Sheets ⇄ Firestore y Correos Opcionales con Resend (`scripts/sheetsSync.js` + `rsvpService.ts`) [Implementado — Fase 3B]:**
   * **Apps Script V8 sin librerías externas (`scripts/sheetsSync.js`):** Autenticación OAuth2 JWT RS256 vía `Utilities.computeRsaSha256Signature` + caché 50 min, credenciales exclusivamente en `Script Properties` (`FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, y opcionales `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `NOTIFY_COUPLES_EMAIL`).
   * **Protección de Confirmaciones y Fórmulas:** `syncSheetToFirestore()` usa `updateMask.fieldPaths` limitado a metadatos administrativos en documentos existentes (nunca sobreescribe respuestas RSVP); `pullConfirmationsFromFirestore()` y `doPost(e)` actualizan solo `H` (si hay correo) y `K..P` con sombreado sutil (`#EBF3E8` / `#F5EAEA`), **protegiendo intacta la columna `J` (`enlacePersonal`)**.
   * **Webhook CORS-Safe con Lectura Autoritativa:** `rsvpService.ts` envía `{ slug }` con `Content-Type: text/plain;charset=utf-8` (`mode: 'no-cors'`, `keepalive: true`) evitando preflight `OPTIONS`; `doPost(e)` valida el slug, lee el documento autoritativo directo desde Firestore bajo `LockService.getScriptLock()` y dispara opcionalmente correos HTML editoriales vía Resend respetando el aislamiento estricto Tier A vs Tier B.

6. **Segunda Vida — Álbum Colaborativo del Evento [Futuro — Fase 4]:**
   * **Activación del Día del Evento:** Modo o ruta activable el día de la boda (**17 de Julio, 2027**) accesible desde el mismo enlace de invitación o códigos QR colocados en las mesas de recepción para subir fotos y videos espontáneos a un repositorio compartido privado de Montserrat & Gerardo.
