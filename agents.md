# REGLAS MAESTRAS DE DESARROLLO Y CONVENCIONES PARA AGENTES DE IA (agents.md)
## Proyecto: Boda Montse & Gerardo (Plataforma de Invitaciones Digitales de Alta Gama)

> **Este documento establece las directrices inquebrantables, arquitectura técnica y estándares de diseño que cualquier agente de IA o desarrollador debe seguir rigurosamente al trabajar en este repositorio.**

---

### 1. Rol y Principios Rectores del Agente

Actúas como un **Tech Lead y Arquitecto Frontend Senior**. Tus decisiones priorizan:
1. **Perfección Visual y Sensibilidad Editorial:** Cada píxel, margen, peso tipográfico y transición debe transmitir la elegancia de una revista de bodas de alta costura.
2. **Robustez y Cero Fugas (Zero Information Leak):** Garantizar la estricta separación de privilegios entre invitados de fin de semana (Tier A) e invitados del día principal (Tier B).
3. **Control Riguroso de Asistencia ("Cero Platos Fantasma"):** El sistema de RSVP no tolera ambigüedades; cada pase debe estar asociado a una persona real o ser liberado explícitamente.
4. **Rendimiento Impecable en Dispositivos Móviles:** Más del 95% de los invitados abrirán el enlace en Safari iOS o Google Chrome en Android vía WhatsApp. Cero *layout shifts* (CLS = 0), carga ultrarrápida de imágenes y audio fluido.

---

### 2. Restricciones Técnicas Inquebrantables

* **Lenguaje & Tipado:** TypeScript en modo estricto. Queda estrictamente prohibido el uso de `any`. Si una estructura es dinámica, usa `unknown` con *type guards* o genéricos debidamente restringidos.
* **Versión de Framework:** React 19. Utiliza patrones modernos (`useActionState`, `useTransition`, Server/Client component conventions si aplica).
* **Gestión de Estilos:** Únicamente Tailwind CSS complementado con variables semánticas en CSS. No uses estilos en línea (`style={{...}}`) salvo para valores calculados dinámicamente en tiempo real (por ejemplo, coordenadas de Framer Motion).
* **Manejo de Formularios y Validación:** Todas las entradas de datos en el RSVP deben validarse mediante esquemas declarativos con **Zod**.
* **Audio en Navegadores Móviles:** Respeta las políticas de *Autoplay* de Apple y Google. Nunca fuerces la reproducción automática con sonido sin un gesto explícito o un diálogo elegante de activación.

---

### 3. Reglas de Diseño e Implementación Visual

#### 3.1. Paleta Editorial Protagonista (Moodboard Aprobado)
La identidad visual adopta una paleta cálida, orgánica y editorial donde **Warm Cream**, **Deep Burgundy** y **Olive Green** son protagonistas estructurales de la experiencia:
* **Warm Cream (`#F2ECE1` / `#E6DEC8`), Pergamino Cálido Suave (`#EAE2D3`) y Lino Salvia Pálido (`#EBEDE6`):** Papel lino crema cálido (`--bg-primary`) como lienzo base (`Hero`, `PersonalNote`, `ParentsTribute`, `Ubicación`, `Itinerario`, `RSVP`), banda full-bleed **Pergamino Cálido Suave** (`.editorial-parchment-band`, `--surface-parchment: #EAE2D3`) para `Dress Code`, banda full-bleed **Lino Salvia Pálido** (`.editorial-sage-linen-band`, `--surface-sage-linen: #EBEDE6`, fibra algodón desaturada en `multiply`, cero rojo/borgoña encima) para `Mesa de Regalos`, `#E6DEC8` (`--bg-surface` / `cream-deep`) para superficies secundarias sutiles, tarjetas *letterpress* en `rgba(250, 247, 241, 0.90)` (`#FAF7F1` con `backdrop-blur`) y filetes de `1px` en `#D8CEBC` (`--border-subtle`).
* **Deep Burgundy (`#4F141C` / hover `#3E0E15`):** Protagonista de bandas editoriales oscuras (`relief-dark`: Cuenta Regresiva, Medallón `ScratchCameo` y `<footer>`), tinta *letterpress* de los títulos `Pinyon Script` de `Itinerario`, `Dress Code` y `RSVP`, eje cronológico de `Itinerario`, acentos tipográficos/divisores de `Dress Code` (incluyendo el filete izquierdo `2px` de `Solo Adultos`), sello de cera 3D en C00, botón principal de confirmación (RSVP) y monograma `M & G`.
* **Olive Green (`#3D4433` / `#4B533A` / `#3C4224`):** Protagonista del sobre fotográfico full-bleed de bienvenida C00 (`#4B533A`), de la banda full-bleed **Verde Oliva Profundo** (`.editorial-olive-band`, `--surface-olive-deep: #3D4433`, texto crema `#F2ECE1` `8.62:1` y filetes/acentos oro viejo `#E6D2A2` `6.80:1`) en `Hospedaje`, y tinta *letterpress* de los títulos `Pinyon Script` de `Ubicación` y `Mesa de Regalos`, además de acentos botánicos monolinea y subrayados en `Ubicación`, enlaces/botones de `Mesa de Regalos` (con filete oro viejo `#8C7248/65` en Santander) e insignias de confirmación (`#3C4224`). **Regla anti-estética navideña:** jamás colocar una banda verde oliva adyacente a una banda borgoña ni mezclar verde y rojo/borgoña en un mismo título u ornamento ni sobre Lino Salvia Pálido; el ritmo vertical obligatorio es **Crema** (`Ubicación` [Oliva `I`] + `Itinerario` [Borgoña `II`]) → **Pergamino cálido suave** (`Dress Code` [Borgoña `III`]) → **Verde Oliva profundo** (`Hospedaje` [Crema `IV`]) → **Lino Salvia Pálido** (`Mesa de Regalos` [Oliva `V`]) → **Crema** (`RSVP` [Borgoña `VI`]) → **Borgoña profundo** (`Footer`).
* **Espresso (`#2D231E`) y Mocha (`#4A3D35`) / Muted (`#5E4F46`):** Reservados **exclusivamente para tipografía y lectura** sobre papel crema (`#F2ECE1` / `#E6DEC8` / `#FAF7F1`), garantizando contraste reforzado WCAG AA/AAA (`13.03:1` Espresso, `8.89:1` Mocha y `6.66:1` Muted sobre `#F2ECE1`, y `>= 5.83:1` incluso sobre `#E6DEC8`) para lectores mayores sin recurrir a negro puro `#000000`. Sobre bandas oscuras Deep Burgundy (`#4F141C`), la lectura principal utiliza crema nítido (`#F2ECE1` al `92%–100%`) y los textos secundarios al menos `90%` (`text-cream/90`). Queda prohibido usar `#2D231E` para bandas oscuras.

**Protocolo de Nombres y Monograma:** En todos los títulos, copy visible, metadatos y `aria-label` se utiliza estrictamente el orden **Montse & Gerardo** (**Montse y Gerardo** en frases corridas) y el monograma **`M & G`** (`MonogramMG`).

**Texturas Táctiles y Fotografía Editorial Raster Activas:** Los 14 assets `.webp` optimizados (`0 B` EXIF, cero SVG botánicos sintéticos en el sobre) residen en `src/assets/images/`: las 3 capas fotográficas extendidas del sobre C00 (`envelope-top-flap.webp`, `envelope-lower-body.webp`, `envelope-top-lining.webp` en `1920×1229`), el sello transparente real (`wax-seal-burgundy.webp`, `337×337` RGBA con `M & G` troquelado tono sobre tono), `cotton-paper-tile.webp` (`512×512`, `38.53 KB`, papel algodón 600g repetible sin costuras), `botanical-emboss-branch.webp` (`480×720` RGBA, `41.83 KB`, ramas de olivo en *blind embossing*), `envelope-texture.webp`, `envelope-lining-olive.webp`, `vellum-overlay.webp`, `hero-couple-bw.webp`, `countdown-relief-bg.webp`, `couple-cameo-photo.webp`, `editorial-divider-bw.webp` y `botanical-card-frame.webp`, mientras las 5 claves ilustrativas opcionales (`heroFrameOrnament`, `venueEngraving`, `itineraryCurtains`, `dressCodeSketch`, `logisticsStamp`) mantienen fallbacks editoriales limpios CSS/SVG.

**Sistema de Acabados Táctiles de Imprenta (`src/index.css`):** Todas las utilidades incluyen degradación limpia en `@media (forced-colors: active)` (desactivando texturas, sombras y gradientes de texto en favor de `CanvasText`):
* **`.editorial-cotton-paper`, `.editorial-parchment-band`, `.editorial-sage-linen-band` y `.editorial-olive-band`:** Superficies full-bleed táctiles sin tarjetas basadas en `cotton-paper-tile.webp` (`420px × 420px`, `0 KB` extra): papel algodón `#F2ECE1` (`paper-ivory`, `letterpress-card`, portada desktop, `EditorialModal`, `EditorialNav`, `FloatingAudioPlayer`), **Pergamino Cálido Suave** (`parchment` en `DressCodeSection`, `#F7F4ED` fundido directamente con `cotton-paper-tile.webp` vía `background-blend-mode: multiply` aterrizando en `~#EAE2D3` con el 100% de la fibra real y contraste `>= 6.08:1`–`11.90:1`), **Lino Salvia Pálido** (`sage-linen` en `GiftsSection`, `#F0F2EB` con `cotton-paper-tile.webp` desaturado en `::before` `mix-blend-mode: multiply` aterrizando en `~#EBEDE6`, contraste Espresso `12.98:1`, Mocha `8.85:1`, Oliva Profundo `8.58:1`, cero borgoña/rojo) y **Verde Oliva Profundo** (`olive-deep` en `LodgingSection`, `#414836` con `background-blend-mode: multiply` + capa `::before` en `soft-light` aterrizando en `~#3D4433` con fibra visible y contraste `8.62:1` crema / `6.80:1` oro viejo `#E6D2A2`). Todas degradan a `Canvas`/`CanvasText` en `@media (forced-colors: active)`.
* **`.editorial-letterpress`, `.editorial-letterpress-on-light` y `.editorial-letterpress-on-dark`:** Bajorrelieve hundido `1px` nítido sin desenfoque para tipografía serif/etiquetas (`.editorial-letterpress`) y títulos principales `Pinyon Script` en tinta alternada sobre papel claro (`.editorial-letterpress-on-light`, Oliva `#3D4433` en `Ubicación`/`Mesa de Regalos`, Borgoña `#4F141C` en `Itinerario`/`Dress Code`/`RSVP`) y sobre banda oscura Verde Oliva (`.editorial-letterpress-on-dark`, Crema `#F2ECE1` en `Hospedaje`).
* **Numerales Romanos en Relieve en Seco (`EditorialRomanNumeral`, `I`–`VI`):** `.editorial-roman-emboss-light`, `.editorial-roman-emboss-parchment`, `.editorial-roman-emboss-sage` y `.editorial-roman-emboss-olive` (`aria-hidden="true"`, `pointer-events-none`, `select-none`) renderizados en **flujo normal encima de cada encabezado** (`2.5rem`/`40px` móvil y `3rem`/`48px` en `sm:`+, `line-height: 1`, `letter-spacing: 0.14em`, `0px` de solapamiento con ramas, eyebrows o `<h2>`) en `Ubicación (I)`, `Itinerario (II)`, `Dress Code (III)`, `Hospedaje (IV)`, `Mesa de Regalos (V)` y `RSVP (VI)` (con aire limpio bajo el marco interior superior), ocultos en `@media (forced-colors: active)`.
* **`.editorial-engraving`:** Grabado/termografía con micro-relieve elevado para títulos caligráficos `Pinyon Script` sobre crema.
* **`.editorial-debossed-rule-x` / `.editorial-debossed-rule-y`:** Filetes divisores `1px` en `#CBBFA9` con brillo adyacente `1px` (`rgba(255, 255, 255, 0.78)`) simulando cuño seco horizontal y vertical (incluyendo los filetes del itinerario).
* **`.editorial-foil-gold`:** Acabado metálico **Hot Stamping en Oro Viejo** (`#E6D2A2` fallback sólido + gradiente `135deg var(--in-oklab)` `#CFAF77` -> `#F5E7C6` -> `#B69358` -> `#EBD9B3` con `background-clip: text` protegido vía `@supports`) **reservado exclusivamente a superficies Deep Burgundy (`#4F141C`)** (`CountdownBand` y variantes legacy de `MonogramMG`). Prohibido sobre papel crema.
* **Sombras Calibradas para Sello de Lacre Real (`wax-seal-burgundy.webp`):** `.editorial-real-wax-seal-shadow` sobre el sobre oliva C00 (`WaxSealEntrance`), `.editorial-wax-seal-on-paper` sobre papel algodón crema claro (`HeroSection`, `drop-shadow` cálido en `rgba(45, 35, 30, ...)`), y `.editorial-wax-seal-on-dark` sobre la banda oscura Deep Burgundy (`<footer>` en `App.tsx`, con micro-separación superior y sombra profunda en `rgba(18, 4, 7, ...)`). Todas resetean `filter: none` en `@media (forced-colors: active)`.
* **Blind Embossing Lateral (`BlindEmbossMargins`) y Muestras Táctiles (`.editorial-swatch-tactile`):** Ramas de olivo prensadas sin tinta (`botanical-emboss-branch.webp`) en los márgenes externos (`left-0` y `right-0 -scale-x-100`, `w-20 sm:w-32 md:w-44`, `aria-hidden="true"`, `pointer-events-none`) de `VenueSection`, `ItinerarySection` (modo `cream`) y `DressCodeSection` (modo `parchment` con `mix-blend-multiply`). En `DressCodeSection`, cada muestra circular aplica `.editorial-swatch-tactile` (`cotton-paper-tile.webp` en `::before` `130px` `mix-blend-mode: multiply` `opacity: 0.62`, profundidad radial mate en `::after` y borde troquelado suave sin brillo plástico, `0 KB` extra, degradando a `1px solid CanvasText` en `@media (forced-colors: active)`).

#### 3.2. Convención Editorial "Cero Chrome de Sitio Web" y Escala Tipográfica Accesible (Adultos Mayores)
* **Unidades Relativas (`rem`) y Piso Absoluto (`12px`):** Toda la tipografía de contenido (excluyendo el sobre C00 ya aprobado) utiliza unidades relativas `rem` para respetar las preferencias de zoom del navegador, con un **piso absoluto de `12px` (`text-xs sm:text-[0.8125rem]`, `12px–13px`)** en micro-etiquetas (`eyebrows`, etiquetas de cuenta regresiva y nombres de muestras de tela). Queda prohibido cualquier texto visible inferior a `12px` (`9px`, `10px`, `11px`).
* **Títulos de Sección y Nombres de los Novios:** Caligrafía clásica expresiva (`Pinyon Script`, `text-[3.25rem] sm:text-[3.75rem] md:text-[4.125rem]` con `leading-[1.12] text-balance` en encabezados de sección, y `text-[2.25rem] sm:text-[2.625rem]` en hitos del itinerario) acompañada de filetes verticales finos (`w-px h-10 editorial-debossed-rule-y`), eliminando badges ovalados estilo SaaS y encabezados genéricos de app.
* **Subtítulos, Fechas y Nombres de Recintos / Padres:** Serif editorial (`Cormorant Garamond` o `Playfair Display`), pesos entre 400 y 600, con escala reforzada (`text-[1.45rem] sm:text-[1.65rem]` en padres/padrinos, `text-lg sm:text-xl` en fecha Hero, `text-lg sm:text-[1.25rem] leading-[1.65]` en citas/notas en cursiva y `text-[2.125rem] sm:text-[2.375rem]` en el código `B17MYG`).
* **Cuerpo de Lectura, Datos Clave y Formularios (`16px+`):** Sans-serif geométrica limpia (`Plus Jakarta Sans` o `Inter`):
  * Párrafos, descripciones, dirección de Jardín Alma, política Solo Adultos, los 4 beneficios del convenio y mesa de regalos en mínimo **`text-base sm:text-[1.0625rem]` (`16px–17px`)** con interlineado generoso **`leading-[1.7]`**.
  * Datos clave y acciones subrayadas/botones primarios (`Ver en mapa`, `Ver ideas`, `Copiar código`, `Ver mesa`, `Ver datos bancarios`, `Copiar CLABE`, `Confirmar asistencia`, horarios verticales `.editorial-vertical-time`, teléfonos, enlaces web y números de evento) en **`15px–16px`** (`text-[0.9375rem] sm:text-base`) con tracking moderado y objetivos táctiles `min-h-[44px]` (`min-h-[48px]` en botones primarios).
  * Formulario RSVP y modal de búsqueda: todos los `<input>`, `<select>` y `<textarea>` en mínimo **`16px` (`text-base`)** (legibilidad óptima y sin zoom automático en Safari iOS), etiquetas `<label>`/`<legend>` en **`13px–14px`** (`text-[0.8125rem] sm:text-sm`) y mensajes de error/ayuda/toasts en **`15px+`** (`text-[0.9375rem]`).
* **Navegación Invisible y Enlaces Subrayados `1px`:** Queda prohibida la barra de navegación horizontal fija superior; `EditorialNav` opera como un único botón minimalista en la esquina superior derecha (`top-4 right-4`, `min-h-[44px]`) que despliega un índice editorial limpio (`text-[0.9375rem]`). En secciones informativas (`VenueSection`, `LodgingSection`, `GiftsSection`), las acciones secundarias se presentan exclusivamente como **enlaces editoriales subrayados (`1px`, `border-b`, `min-h-[44px]`)**, sin botones cuadrados ni íconos decorativos redundantes. El botón sólido en **Deep Burgundy (`bg-burgundy text-cream hover:bg-burgundy-hover`)** se reserva estrictamente para las acciones primarias de confirmación en `RsvpSection` y `GuestLookupModal`. Los campos de formulario emplean líneas inferiores minimalistas (`border-0 border-b border-muted bg-transparent`) preservando accesibilidad (`text-base`, `min-h-[48px]`, `:focus-visible`, `aria-invalid`).

#### 3.3. Animaciones con Framer Motion
* Las animaciones deben ser sutiles (*ease-out*, duración de 0.5s a 0.8s). Evitar animaciones elásticas o caricaturescas (*bouncy*).
* Toda animación de scroll debe respetar la directiva `@media (prefers-reduced-motion: reduce)`.

#### 3.4. Reglas para la Capa de Bienvenida (C00), Papelería Táctil y Canvas Interactivo
* **Gestión de Estado en Memoria y Ciclo de Vida de Audio:** El estado de apertura (`isOpened`, `isOpening`) y el audio (`isPlaying`, `audioUnlocked`) deben gestionarse únicamente en estado de React en memoria dentro del contexto global (`GuestContext`). `isOpened` persiste durante la sesión activa de la página (sin reiniciarse al navegar por anclas, abrir modales, enviar el RSVP o redimensionar la ventana), pero **nunca se guarda en `sessionStorage`**, permitiendo revivir la apertura del sobre al recargar (`F5`) y desbloquear el audio en el nuevo ciclo de documento. Mientras `isOpened` sea falso, el contenido principal `<main>` y `<footer>` deben permanecer `inert`. **Invariante de Audio tras Recarga:** `audioUnlocked` e `isPlaying` deben iniciar **siempre en `false`** al montar la aplicación y jamás hidratarse como `true` desde almacenamiento persistente, pues los navegadores móviles reinician el permiso del `AudioContext` al recargar.
* **Aceleración por Hardware & Rendimiento Móvil:** La coreografía continua sin pausas muertas de apertura hacia arriba del sobre fotográfico C00 (`WaxSealEntrance`, ~`1.28s` total: Tiempo 1 `0.03s–0.81s` levantamiento inmediato de la solapa superior con el sello de lacre adherido en su cara frontal a `opacity: 1` sin efecto fantasma, `rotateX: 0deg → 104deg`, `ease: [0.42, 0.04, 0.22, 1]` sobre `transform-origin: top center` y `perspective: 1400px`, revelando el centro completamente limpio de `envelope-lower-body.webp`, el forro crema real `envelope-top-lining.webp` y el interior de papel algodón; Tiempo 2 traslapado `0.44s–1.28s` descenso ponderado y disolución simultánea del sobre `y: '10vh'`, `opacity: 0` y del fondo oliva `#4B533A`, `ease: [0.35, 0, 0.2, 1]`) debe ejecutarse en compositor GPU (`transform-gpu`, `will-change-transform`, `backface-visibility: hidden` / `-webkit-backface-visibility: hidden`) y degradar a un `fade-out` de `0.35s` bajo `prefers-reduced-motion: reduce`.
* **Desbloqueo Limpio de Audio, Pista Maestra (`wedding-theme.mp3`) y Ciclo de Vida Móvil:** La pista ambiental definitiva (`src/assets/audio/wedding-theme.mp3`, MP3 `128 kbps`, `44.1 kHz` estéreo, `~3:36` / `216.1s` en loop con fade-in `2s` y fade-out `2.5s`, `3.46 MB` / `3.30 MiB`, sin metadatos ni carátulas) se importa estáticamente vía Vite en `GuestContext` usando HTML5 `Audio` nativo (sin instalar `howler`) con `preload="metadata"` para proteger el `LCP < 1.2s`. La invocación de `unlockAndPlayAudio()` se ejecuta sincrónicamente dentro del manejador de clic/toque del sello de cera (`WaxSealEntrance`) y del reproductor flotante (`FloatingAudioPlayer`, con `aria-pressed` y sincronización nativa `play`/`pause`/`ended`), aplicando un *fade-in* gradual de volumen (`0 -> 0.45` en `~1.2s`, seguro ante `audio.volume` de solo lectura en iOS Safari) y pausa automática en `visibilitychange` (`document.hidden === true`) y `pagehide`.
* **Primitivas de Papelería (`EditorialSurface`), Sobre Fotográfico Full-Bleed Cover `1920×1229` de 3 Capas `.webp` (C00), Medallón Texturizado, Modales de Papelería y Assets Raster (`src/assets/images/`):** Todas las secciones táctiles (`paper-ivory` en `#F2ECE1`, `relief-dark` en Deep Burgundy `#4F141C` y `letterpress-card` en `#FAF7F1/90`) se construyen sobre bandas *full-bleed* con columna editorial contenida (`max-w-3xl`) y filetes finos `1px` (`border-divider`). El sobre C00 (`WaxSealEntrance`) ensambla en un escenario cover full-bleed `.editorial-envelope-cover-stage` (`width: max(100vw, calc(100dvh * 1920 / 1229))`, `height: max(100dvh, calc(100vw * 1229 / 1920))`, relación exacta `1920/1229` sin barras laterales en móvil, ventana cuadrada ni escritorio) las **3 capas fotográficas extendidas `1920×1229`** importadas estáticamente vía ES: `envelope-lower-body.webp` (`z-10`, con relieves botánicos y fibra extendidos hasta ambos bordes de escritorio) sobre interior `.editorial-cotton-paper` (`z-0`), solapa superior móvil `envelope-top-flap.webp` (`z-20`, cara frontal) y forro interior crema `envelope-top-lining.webp` (cara trasera `backface-hidden`), eliminando por completo SVG botánicos sintéticos. Un refuerzo táctil discreto de grano de algodón (`.editorial-envelope-desktop-tooth` con `cotton-paper-tile.webp` en `mix-blend-mode: soft-light`, `opacity: 0.06` móvil / `0.14` en `md:`+, enmascarado con el alfa de cada capa bajo el sello y el texto) preserva el poro de papel nítido en monitores amplios sin oscurecer el oliva. La portada cerrada **no muestra fecha ni textos operativos** y ancla `PARA` + el destinatario personalizado en caligrafía `Pinyon Script` (`.editorial-envelope-letterpress`) centrado en `top-[10.5%] sm:top-[10%]` (`w-[min(82vw,360px)]`) sobre la cara frontal para girar solidariamente con la solapa. Dentro de la cara frontal de la solapa superior (en las coordenadas exactas `left-[49.96%]`, `top-[54.52%]`, `w-[14.04%] aspect-square` sobre el lienzo `1920×1229`), integra píxel a píxel el sello de lacre transparente real `src/assets/images/wax-seal-burgundy.webp` (`337×337` RGBA con monograma `M & G` troquelado tono sobre tono, sombra de contacto limpia `.editorial-real-wax-seal-shadow`, botón nativo `aria-label="Abrir invitación de Montse y Gerardo"`), el cual gira solidariamente adherido a la solapa a `opacity: 1` dejando el centro de `envelope-lower-body.webp` completamente limpio. En la portada de escritorio (`HeroSection`, sobre `.editorial-cotton-paper` crema) y en el cierre (`<footer>` de `App.tsx`, sobre Deep Burgundy `#4F141C`), se unifica el mismo sello fotorrealista transparente `wax-seal-burgundy.webp` mediante import ES estático (`0 KB` adicionales por deduplicación de Vite, `width={337}` `height={337}`, `aria-hidden="true"`, `alt=""`, `object-contain select-none pointer-events-none`): en `HeroSection` a `w-[82px] h-[82px] sm:w-[96px] sm:h-[96px]` con `.editorial-wax-seal-on-paper` (`decoding="async"`) y en el cierre `<footer>` a `w-[72px] h-[72px] sm:w-[84px] sm:h-[84px]` con `.editorial-wax-seal-on-dark` (`loading="lazy"`, `decoding="async"`). `MonogramMG` se conserva como respaldo vectorial en `ScratchCameo`. Todos los modales (`EditorialModal`, `GuestLookupModal` y Transferencia Bancaria) y la tarjeta RSVP (`letterpress-card`) conservan doble filete `1px` y enmarcado botánico anclado a esquinas/márgenes sin recorte en escritorio. Los botones primarios en Deep Burgundy de `RsvpSection` y `GuestLookupModal` son estrictamente tipográficos (**cero íconos de software**). `FloatingAudioPlayer` utiliza `bg-cream/95` con texto `text-espresso` para garantizar contraste `>= 10:1` sobre bandas Deep Burgundy y Warm Cream. La carpeta `src/assets/images/` acepta exclusivamente assets raster optimizados de producción (prioridad `.avif` > `.webp` > `.jpg` > `.jpeg` > `.png`, cero SVG clipart), resueltos dinámicamente desde `src/config/editorialAssets.ts` o imports ES estáticos, con `loading="lazy" decoding="async"` bajo el pliegue y `width`/`height` explícitos (`CLS = 0`).
* **Marco en Arco con Revelado Automático al Scroll (`ScratchCameo`):** Pieza editorial puramente contemplativa (sin botones ni textos operativos de UI) montada sobre la banda Deep Burgundy (`#4F141C`) como un `<figure>` arquitectónico en arco (`aspect-[3/4]`, `rounded-t-full rounded-b-[4px]`, `w-[264px] sm:w-[296px]`, `overflow-hidden`, `.editorial-arch-shadow`, `CLS = 0`):
  * **Revelado Analógico y Micro-Paralaje GPU:** `couple-cameo-photo.webp` (`alt` descriptivo, `loading="lazy"`, `decoding="async"`) se envuelve en capas GPU (`transform`, `opacity`) con micro-paralaje vertical suave (`useScroll` + `useTransform` en rango `['-4%', '4%']` y sobrecarga `scale-[1.09]` para impedir huecos en bordes) y revelado *darkroom* al entrar en pantalla (`whileInView`, `viewport={{ once: true, amount: 0.4 }}`, `opacity: 0.88 → 1`, `scale: 1.05 → 1`, `1.25s`, curva `[0.22, 1, 0.36, 1]`).
  * **Hoja de Papel Vegetal Automática y Doble Filete Oro Viejo:** Una hoja translúcida decorativa (`.editorial-vellum-veil`, `aria-hidden="true"`, `pointer-events-none`) se desliza automáticamente hacia afuera al entrar en vista (`x: '105%'`, `y: '-4%'`, `rotate: 3`, `opacity: 0`, `1.35s`) dejando la fotografía 100% nítida, abrazada únicamente por un **doble filete interior finísimo en oro viejo** (`inset-[8px]` en `border-[#E6D2A2]/55` e `inset-[13px]` en `border-[#E6D2A2]/25`).
  * **Accesibilidad (`useReducedMotion()` y `forced-colors`):** Si el usuario prefiere movimiento reducido, omite por completo la hoja de papel vegetal, el paralaje y el escalado, mostrando la fotografía nítida desde el inicio; en `@media (forced-colors: active)`, `.editorial-vellum-veil` se oculta y los filetes adoptan `CanvasText`.

---

### 4. Protocolo de Aislamiento de Tier (Seguridad Anti-Fugas)

```typescript
// INVARIANTE ARQUITECTÓNICA:
// Un invitado Tier B jamás debe recibir, renderizar ni sospechar la existencia de eventos del Viernes,
// el código de vestimenta de Boda Civil – Cocktail ni el Hotel Alma Boutique (Hotel Sede).
```

1. **Aislamiento Condicional Limpio:**
   * Cuando `guest.tier === 'B'` (o vista genérica `/`), el recinto (`VenueSection`), el itinerario (`ItinerarySection`), la sección **`Dress Code`** (`DressCodeSection`), el hospedaje (`LodgingSection`) y el RSVP (`RsvpSection`) deben renderizarse sin espacios residuales, separadores flotantes ni mención alguna en `innerText` o `innerHTML` a Viernes 16, 16 de julio, Ceremonia civil, Boda civil, Boda religiosa (en Dress Code), Icebreaker, Etiqueta cocktail, vestido corto, azul marino, enlace Pinterest `acHfyfRiT`, **Hotel Alma Boutique** (Hotel Sede) ni su enlace de WhatsApp Business (`PO63KQ22FUESM1`).
   * En `DressCodeSection` (titulada únicamente **`Dress Code`**, sin `"Guía de estilo"` ni `"Código de vestimenta"`), Tier A visualiza **Boda civil** (`Etiqueta cocktail`, `Mujeres: vestido corto.`, `Caballeros: traje.`, 5 muestras circulares abiertas auditadas en tonos neutros/cálidos — `Arena`, `Camel`, `Terracota Suave`, `Taupe`, `Espresso` — sin blanco ni azul marino, nota reservando blanco para la novia y azul marino para el novio + Pinterest `https://pin.it/acHfyfRiT`) seguido de **Boda religiosa** (`Etiqueta formal`, `Mujeres: vestido largo.`, `Caballeros: traje formal.`, 5 muestras circulares abiertas auditadas en tonos pastel — `Rosa Empolvado`, `Lavanda`, `Azul Polvo`, `Salvia Pastel`, `Durazno` — sin blanco, marfil ni negro, nota reservando blanco y marfil para la novia y negro para el novio + Pinterest `https://pin.it/3UI6ASAqb`); Tier B, Participación y vista genérica renderizan directamente **`Etiqueta formal`** bajo `Dress Code` con únicamente los 5 swatches pastel, sin el encabezado `"Boda religiosa"` ni rastro del evento civil o su paleta.
   * En `LodgingSection`, Tier A visualiza exclusivamente **Hotel Alma Boutique** (Jiutepec, Morelos, reservación directa vía WhatsApp Business `https://wa.me/message/PO63KQ22FUESM1?src=qr`) y Tier B / genérico visualiza exclusivamente **Hostería Las Quintas Cuernavaca** (Cuernavaca, Morelos, código de convenio copiable `B17MYG`, 4 beneficios, teléfonos `777 349 1957` / `777 135 9048` y `https://hosterialasquintas.com.mx`).
   * Queda prohibido ocultar elementos con `display: none` o clases CSS como `hidden` si los datos del Viernes, Cocktail o Hotel Sede quedan presentes en el DOM HTML inspeccionable. Todo bloque exclusivo de Tier A debe condicionarse a nivel React (`{guest.tier === 'A' && ...}`).
2. **Blindaje de Textos y Orden de Portada (`HeroSection`):**
   * Orden de lectura en portada (sin conteo de pases reservados; los pases se muestran únicamente en `RsvpSection` y `digitalPass.ts`): 1) Frase de apertura (`Entre tantos caminos, la vida nos permitió encontrarnos. Hoy elegimos caminar juntos para siempre.`), 2) `Montserrat & Gerardo`, 3) Bloque de fecha blindado por Tier (`Fin de semana de celebración` / `16 y 17 de julio de 2027` para Tier A; `Nuestra boda` / `17 de julio de 2027` para Tier B, Participación y vista genérica), 4) `Con especial cariño para:` + `{guest.nombreMostrar}` (o `Nuestros queridos invitados` en vista genérica).
   * `PersonalNoteSection` renderiza únicamente notas personalizadas (`guest.notaPersonal`) cuando existen, con encabezado `"Nota personal"` para evitar repetir el nombre del invitado tras la portada.
3. **Manejo de Invitados No Identificados o URLs Genéricas:**
   * Si la URL no contiene `?guest=ID` o el ID es inexistente, el sistema debe presentar una vista predeterminada elegante (Tier B genérico) con un modal para ingresar nombre o contactar a los novios (`+52 55 2576 4101`), sin romper la aplicación.

---

### 4.1. Datos Reales Integrados (`src/config/eventDetails.ts`) y Pendientes Reales Restantes

* **Datos Reales Activos en Producción:**
  * **Protocolo y Bienvenida:** Portada `HeroSection` ordenada con frase de apertura, `Montserrat & Gerardo`, fecha blindada por Tier y `Con especial cariño para: {guest.nombreMostrar}` (sin conteo de pases en portada), seguida opcionalmente por `PersonalNoteSection` (`Nota personal` cuando existe `guest.notaPersonal`) y bloque protocolario de padres en `ParentsTributeSection` (Padres de la Novia: Erika Berenice Limas Camacho y Juan Ignacio Alvarado Barajas; Padres del Novio: María Carolina Vélez Martínez y Gerardo Ramón Martínez Díaz † con nota conmemorativa *"Siempre presente en nuestros corazones."*).
  * **Recinto Único Consolidado (`VenueSection`):** Papel algodón crema con detalle botánico monolinea de rama de olivo (`strokeWidth="0.9"`, `fill="none"`), filete vertical corto en oliva `#3D4433/35` y enlace subrayado `Ver en mapa` en verde oliva para **Jardín Alma** (`Begonias 10, Atlacomulco, 62560 Jiutepec, Mor.`), con momentos segmentados por Tier y cero tarjetas.
  * **Itinerario Real (`ItinerarySection`):** Papel algodón crema diferenciado mediante eje vertical cronológico en **borgoña profundo** (`#4F141C`), nodos romboidales y filetes finos bajo los encabezados de día: Viernes 16 (solo Tier A: `6:00 p. m.` Ceremonia civil y `7:00 p. m.` **Icebreaker** — *"Un momento para convivir, brindar y disfrutar juntos antes del gran día."*) y Sábado 17 (Universal: `13:30` Cita de Invitados, `14:00` Ceremonia Religiosa, `15:00` Cóctel de Bienvenida, `16:00` Banquete, `17:00` Inicio de la Fiesta).
  * **Dress Code y Nota Solo Adultos (`DressCodeSection`):** Banda full-bleed **Pergamino Cálido Suave** (`.editorial-parchment-band` con fibra algodón en `multiply`, cero tarjetas) con título único **`Dress Code`** y acentos borgoña: Tier A en **2 columnas abiertas** (`md:grid-cols-2`, separadas por filete `1px` borgoña) con **Boda civil** (`Etiqueta cocktail`, `Mujeres: vestido corto.`, `Caballeros: traje.`, paleta sugerida circular en 1 fila `Arena`/`Camel`/`Terracota Suave`/`Taupe`/`Espresso`, reserva de blanco y azul marino + Pinterest `acHfyfRiT`) y **Boda religiosa** (`Etiqueta formal`, `Mujeres: vestido largo.`, `Caballeros: traje formal.`, paleta sugerida circular en 1 fila `Rosa Empolvado`/`Lavanda`/`Azul Polvo`/`Salvia Pastel`/`Durazno`, reserva de blanco/marfil y negro + Pinterest `3UI6ASAqb`); Tier B y vista genérica en columna centrada mostrando únicamente `Etiqueta formal` y su paleta pastel sin encabezado `"Boda religiosa"`. Debajo conserva **Solo Adultos** con filete vertical izquierdo `2px` en borgoña profundo.
  * **Hospedaje Real por Tier (`LodgingSection`):** Banda full-bleed **Verde Oliva Profundo** (`.editorial-olive-band`, `#3D4433`, texto crema `#F2ECE1` y filetes en oro viejo `#E6D2A2`, cero tarjetas): **Hotel Alma Boutique** (Jiutepec, Morelos — exclusivo Tier A vía WhatsApp Business `https://wa.me/message/PO63KQ22FUESM1?src=qr`) y **Hostería Las Quintas Cuernavaca** (Cuernavaca, Morelos — Tier B / Participación / genérico con código protagonista **`B17MYG`** entre dos filetes oro viejo, 4 beneficios en lista abierta, teléfonos `777 349 1957` / `777 135 9048` y enlace a `https://hosterialasquintas.com.mx`).
  * **Mesa de Regalos y Datos Bancarios (`GiftsSection`):** Banda full-bleed **Lino Salvia Pálido** (`.editorial-sage-linen-band`, numeral `V` en relieve en seco, título `Mesa de Regalos` en tinta verde oliva `#3D4433` con `.editorial-letterpress-on-light`, cero rojo/borgoña) con filas editoriales abiertas divididas por `1px` y enlaces subrayados en verde oliva para **Liverpool** (`60094549`) y **El Palacio de Hierro** (`5005848`), más bloque abierto de transferencia **Santander** (Beneficiario: José Gerardo Martínez Vélez, CLABE `014180566171568708`, Cuenta `56617156870`) diferenciado con divisor fino y filete vertical izquierdo `2px` en oro viejo (`#8C7248/65`) y botones subrayados de copiado en verde oliva.
  * **RSVP y WhatsApp Real (`RsvpSection`, `whatsappService.ts`):** Fecha límite `1 de julio, 2027` y número destino `+52 55 2576 4101` (`https://wa.me/525525764101`).
  * **Audio Ambiental Definitivo (`src/assets/audio/wedding-theme.mp3`):** Canción definitiva elegida por los novios optimizada a MP3 `128 kbps` estéreo (`44.1 kHz`, `216.1s`, `3.46 MB` / `3.30 MiB`, fade-in `2s` / fade-out `2.5s`, sin metadatos ni carátulas).
* **Pendientes Reales Restantes (fuera de alcance hasta recibir confirmación final):**
  1. Nombres definitivos de **padrinos** (`EVENT_DETAILS.protocol.godparents`, actualmente `[]` y omitido del DOM).
  2. **Fotografías formales** finales de la sesión de Montse & Gerardo.

---

### 5. Protocolo de RSVP "Cero Platos Fantasma", Participación y Experiencia Concierge (Fase 3A)

1. **Tope Absoluto de Pases y Tarjeta de Participación:**
   * Para `tipoInvitacion === 'invitacion'`, la UI muestra claramente *"Hemos reservado X pases para tu familia"* y el selector de asistentes jamás supera `guest.pasesAsignados`.
   * Para `tipoInvitacion === 'participacion'` (`pasesAsignados === 0`), `#rsvp` renderiza la tarjeta editorial **"Participación de Boda"** sin selector de pases, sin formulario ni fecha límite, con un único botón Deep Burgundy hacia WhatsApp de felicitación (`buildParticipationWhatsAppUrl`).
2. **Identificación Nominal Obligatoria, Sanitización Anti-XSS y Campos Concierge:**
   * Implementada activamente en `src/types/rsvp.ts` (`createRsvpSchema`, `createRsvpResponseSchema` + `validateRealFullName`) y `src/utils/sanitize.ts` (`sanitizeText`, `sanitizeMultilineText`).
   * Cada pase confirmado exige nombre y apellido reales (mínimo 2 palabras alfabéticas de `>= 2` caracteres), rechazando dígitos y placeholders genéricos (`"Acompañante"`, `"Invitado"`, `"Persona"`, `"N/A"`, `"Test"`, etc.).
   * Campos opcionales validados por Zod: `correo` (email válido, máx. 120), `restricciones` (máx. 300) y `cancionSugerida` (máx. 140).
   * Toda entrada libre se sanitiza contra HTML/XSS antes de validar y persistir.
3. **Dedicatoria Secreta y Concierge Post-Confirmación:**
   * **Dedicatoria Secreta (`PersonalNoteSection`):** Si `guest.notaPersonal?.trim()` tiene contenido, se monta justo después de `HeroSection` sobre papel algodón; si está vacía o es vista genérica, retorna `null` (cero nodos en DOM).
   * **Calendario `.ics` por Tier (`src/utils/calendarIcs.ts`):** Genera `Boda-Montse-y-Gerardo.ics` (`America/Mexico_City`) con 2 eventos (Viernes 16 Ceremonia civil e Icebreaker + Sábado 17 Boda Montse & Gerardo) para Tier A y únicamente 1 evento (Sábado 17) para Tier B, con cero fugas.
   * **Pase Digital PNG (`src/utils/digitalPass.ts`):** Genera `Pase-Boda-Montse-y-Gerardo.png` (`1080×1500 px`) en HTML5 Canvas nativo sin librerías externas, respetando el aislamiento Tier A vs Tier B.
4. **Despacho en Cloud Firestore (`invitados/{id_slug}`) + WhatsApp:**
   * **Paso 1:** Validación Zod y escritura en `invitados/{id_slug}` vía `firebase/firestore/lite` (`updateDoc` perezoso desde `src/config/firebase.ts` y `src/services/rsvpService.ts`), mutando exclusivamente los 7 campos permitidos en `firestore.rules`, más disparo no bloqueante opcional a `VITE_SHEETS_WEBHOOK_URL` (Fase 3B).
   * **Paso 2:** Generación del mensaje de WhatsApp estandarizado hacia `+52 55 2576 4101` (`src/services/whatsappService.ts`).
   * **Blindaje de Producción:** El simulador `?rsvpTestError=1` y el respaldo `src/data/mockGuests.ts` están restringidos estrictamente a `import.meta.env.DEV` y eliminados del bundle de producción.

---

### 6. Contrato Firestore `invitados`, Reglas de Seguridad (`firestore.rules`) y Sincronización

```typescript
// INVARIANTE DE SOBERANÍA DE DATOS:
// La Web NUNCA sobreescribe metadatos de Sheets (`id_slug`, `nombreMostrar`, `categoria`, `tier`, `tipoInvitacion`, `pasesAsignados`, `notaPersonal`, `telefono`).
// Google Sheets NUNCA sobreescribe la confirmación de la Web si ya existe un estatus Confirmado/Declinado.
```

1. **Contrato 1:1 de la Colección Cloud Firestore `invitados` (ID de documento = `id_slug`):**
   * **Metadatos de Solo Lectura (Propiedad de los Novios / Google Sheets):** `id_slug`, `nombreMostrar`, `categoria` (`'Familia' | 'Amigos' | 'Participación'`), `tier` (`'A' | 'B'`), `tipoInvitacion` (`'invitacion' | 'participacion'`), `pasesAsignados` (`0` en `participacion`, `>= 1` en `invitacion`), `notaPersonal?`, `telefono?`.
   * **Campos de Respuesta RSVP (Únicos 7 campos escribibles desde la Web):** `estado` (`'Confirmado' | 'Declinado'`), `asistentesConfirmados` (`int`), `nombresAcompanantes` (`string[]`), `restricciones` (`string <= 300`), `cancionSugerida` (`string <= 140`), `correo` (`string <= 120`), `fechaRespuesta` (`string` ISO 8601).
2. **Reglas de Seguridad (`firestore.rules` — Proyecto `boda-montse-gerardo-2027`):**
   * `allow list: if false;` (anti-enumeración de la colección `invitados`) y `allow get: if true;` (lectura puntual por capability-URL `id_slug`).
   * `allow create, delete: if false;` (altas/bajas reservadas a Admin SDK / Google Apps Script).
   * `allow update:` bloqueado para `tipoInvitacion == 'participacion'` o `pasesAsignados < 1`; restringido estrictamente vía `affectedKeys().hasOnly(...)` a los 7 campos RSVP, validando tope `asistentesConfirmados <= resource.data.pasesAsignados`, `asistentesConfirmados == 0` en `'Declinado'` y límites de longitud en textos y lista.
   * Regla catch-all final denegando lectura/escritura a cualquier otra ruta (`match /{document=**} { allow read, write: if false; }`).
3. **Variables de Entorno y Secretos (`.env.example` + `.github/workflows/deploy-pages.yml`):**
   * Prohibido versionar credenciales reales; configurar únicamente vía `.env.local` (ignorado en `.gitignore`) y GitHub Actions Secrets: `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID` y `VITE_SHEETS_WEBHOOK_URL` (opcional, Fase 3B).
4. **UI Optimista en React 19 (`src/services/rsvpService.ts` y `RsvpSection.tsx`):**
   * Usa `useOptimistic` + `useTransition` para transicionar de inmediato al estado confirmado/declinado sin pantallas de carga bloqueantes y ejecuta *safe rollback* con Toast si falla Firestore.
5. **Sincronización Bidireccional Google Sheets ⇄ Firestore y Correos Resend (`scripts/sheetsSync.js` — Fase 3B Implementada):**
   * **Menú `"Boda M & G"` en Google Sheets (pestaña `Invitados`, 17 columnas `A..Q`):** `syncSheetToFirestore()` (empuje seguro con validación de slugs duplicados, paginación `pageToken` y `updateMask.fieldPaths` limitado exclusivamente a metadatos administrativos para jamás pisar confirmaciones ni respuestas RSVP; solo rellena `correo` si en Firestore está vacío), `pullConfirmationsFromFirestore()` y `testFirestoreConnection()`.
   * **OAuth2 JWT RS256 Nativo:** Firma el JWT con `Utilities.computeRsaSha256Signature` sin librerías externas leyendo credenciales desde `PropertiesService.getScriptProperties()` (`FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`) con caché de 50 minutos en `CacheService`.
   * **Webhook CORS-Safe (`rsvpService.ts` -> `doPost(e)`):** El frontend dispara un `POST` no bloqueante con `Content-Type: text/plain;charset=utf-8`, `mode: 'no-cors'`, `keepalive: true` enviando únicamente `{ slug }`. `doPost(e)` valida el slug, lee el documento autoritativo directo desde Firestore (nunca confía en campos no verificados del POST), usa `LockService.getScriptLock()` y actualiza `H` (solo si Firestore tiene correo) y `K..P` (con sombreado `#EBF3E8` / `#F5EAEA`), **sin tocar jamás la columna `J` (`enlacePersonal`)**.
   * **Notificaciones Opcionales con Resend:** Si existen `RESEND_API_KEY` y `RESEND_FROM_EMAIL` en Script Properties, envía confirmación HTML editorial al invitado (con aislamiento estricto Tier A vs Tier B: cero menciones a Viernes 16, Ceremonia Civil, Cocktail o Hotel Alma si `tier !== 'A'`) y aviso opcional a `NOTIFY_COUPLES_EMAIL`. Si no están configuradas, omite correos limpiamente sin error.

---

### 7. Estructura de Directorios Recomendada

```
.
├── .env.example             # Plantilla de variables VITE_FIREBASE_* y VITE_SHEETS_WEBHOOK_URL (sin secretos)
├── firebase.json            # Configuración mínima para despliegue de firestore.rules
├── firestore.rules          # Reglas de seguridad Cloud Firestore para colección `invitados`
├── scripts/
│   └── sheetsSync.js        # Google Apps Script V8: sync bidireccional Sheets <-> Firestore, webhook doPost y correos Resend (Fase 3B)
├── src/
│   ├── assets/              # Tipografías locales, monograma SVG, audio y fotografías
│   │   ├── audio/           # Pista ambiental definitiva wedding-theme.mp3 (128 kbps, 44.1 kHz estéreo, 216.1s, 3.30 MiB, fades 2s/2.5s, sin carátula)
│   │   ├── fonts/           # Fuentes web optizadas (WOFF2)
│   │   └── images/          # 11 assets .webp activos (cotton-paper-tile, botanical-emboss-branch, envelope-texture, envelope-lining-olive, wax-seal-burgundy, vellum-overlay, hero-couple-bw, countdown-relief-bg, couple-cameo-photo, editorial-divider-bw, botanical-card-frame) + 5 fallbacks CSS/SVG
│   ├── components/
│   │   ├── editorial/       # EditorialSurface, BlindEmbossMargins, WaxSealEntrance, HeroSection, PersonalNoteSection, ParentsTributeSection, CountdownBand, ScratchCameo, EditorialPhotoDivider, MonogramMG
│   │   ├── itinerary/       # ItinerarySection (cronograma dinámico real segmentado Viernes/Sábado)
│   │   ├── logistics/       # VenueSection (recinto único Jardín Alma) y LodgingSection (Hotel Alma Boutique Tier A / Hostería Las Quintas Tier B)
│   │   ├── dresscode/       # DressCodeSection (doble código de vestimenta Cocktail Tier A / Formal Universal con Pinterest y política Solo Adultos)
│   │   ├── rsvp/            # RsvpSection (formulario blindado + correo/canción + Participación + Concierge .ics/Pase) y GuestLookupModal
│   │   ├── gifts/           # GiftsSection (Liverpool 60094549, El Palacio de Hierro 5005848 y modal Santander CLABE/Cuenta)
│   │   └── common/          # FloatingAudioPlayer, ToastProvider, EditorialModal, EditorialNav
│   ├── config/
│   │   ├── editorialAssets.ts # Manifiesto tipado de assets táctiles/ilustraciones (Fase 1 y 2) y fallbacks
│   │   ├── eventDetails.ts    # Datos reales centralizados: protocolo familiar, Jardín Alma, horarios, dress code dual, Solo Adultos, hospedaje, regalos, Santander y WhatsApp +52 55 2576 4101
│   │   └── firebase.ts        # Inicialización perezosa de Firebase App + Firestore Lite vía VITE_FIREBASE_*
│   ├── context/
│   │   └── GuestContext.tsx   # Contexto global asíncrono (fetchGuestBySlug), sobre C00 y ciclo de vida de audio
│   ├── data/
│   │   └── mockGuests.ts      # Respaldo exclusivo de desarrollo (`import.meta.env.DEV`) cuando Firebase no está configurado
│   ├── hooks/
│   │   └── useCountdown.ts    # Hook de cuenta regresiva a Julio 2027
│   ├── services/
│   │   ├── rsvpService.ts   # Lectura puntual `fetchGuestBySlug` y escritura `submitRsvpResponse` sobre Firestore `invitados/{id_slug}` + webhook opcional
│   │   └── whatsappService.ts # Constructor y codificador de enlaces wa.me (confirmación, declinación, participación y contacto)
│   ├── types/
│   │   ├── guest.ts         # Re-exportación del contrato unificado de `rsvp.ts`
│   │   └── rsvp.ts          # Contrato 1:1 de colección `invitados`, esquemas Zod y validación nominal "Cero Platos Fantasma"
│   └── utils/
│       ├── calendarIcs.ts   # Generador puro RFC 5545 (.ics) con aislamiento estricto Tier A vs Tier B
│       ├── clipboard.ts     # Utilidad segura copyToClipboard con fallback Safari iOS
│       ├── digitalPass.ts   # Generador HTML5 Canvas puro de Pase Digital PNG (1080×1500 px) por Tier
│       └── sanitize.ts      # Sanitización anti-XSS y normalización de entradas RSVP
├── agents.md                # Reglas maestras para agentes de IA
└── especificaciones_tecnicas.md # Especificaciones formales del proyecto
```

---

### 8. Convenciones de Código y Buenas Prácticas

1. **Nombres de Componentes y Archivos:** PascalCase para componentes (`HeroSection.tsx`), camelCase para utilidades y hooks (`useAudioPlayer.ts`).
2. **Manejo de Errores y UI Optimista:** Todos los llamados asíncronos (copiado al portapapeles, mutaciones de Firestore, webhook a Sheets) deben implementar rollback y feedback visual claro mediante Toasts sobrios con la paleta editorial.
3. **Accesibilidad (A11y):**
   * Botones con `aria-label` descriptivos.
   * Modales con control de foco accesible (`Dialog` accesible).
   * Contraste de texto en cumplimiento con WCAG AA (mínimo ratio 4.5:1 para texto normal y 3:1 para texto grande sobre `#F2ECE1`, `#E6DEC8`, `#4F141C` y `#555F36`).

---

### 9. Criterios de Aceptación para Tareas Agénticas

Antes de dar por concluida cualquier tarea o entrega de código, el agente debe verificar:
1. `npm run build` o compilación TypeScript sin errores ni advertencias de tipo (`tsc --noEmit`).
2. Cero componentes huérfanos o importaciones no utilizadas.
3. Validación en tres anchos de pantalla: Móvil (390px - iPhone), Tablet (768px - iPad) y Desktop (1440px).
4. Aislamiento absoluto de datos entre Tier A y Tier B verificado en escenarios de prueba.
5. Invariante de soberanía de datos comprobada: una actualización en Sheets nunca pisa una confirmación existente en Firestore, y una confirmación web actualiza únicamente las columnas de asistencia en Sheets.
