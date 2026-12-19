import React, { useCallback, useEffect, useId, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useGuest } from '../../context/GuestContext';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const FULL_FALLBACK_TIMEOUT_MS = 1420;
const REDUCED_FALLBACK_TIMEOUT_MS = 480;

interface BlindEmbossArtworkProps {
  readonly viewBox: string;
  readonly stems: readonly string[];
  readonly leaves: readonly string[];
  readonly veins: readonly string[];
  readonly className: string;
}

/**
 * Renderiza ramas de olivo en relieve en seco estrictamente monocromático
 * (doble trazo desfasado ~1px: luz superior-izquierda + sombra inferior-derecha).
 */
const BlindEmbossArtwork: React.FC<BlindEmbossArtworkProps> = ({
  viewBox,
  stems,
  leaves,
  veins,
  className,
}) => (
  <svg
    viewBox={viewBox}
    fill="none"
    aria-hidden="true"
    focusable="false"
    className={`pointer-events-none select-none ${className}`}
  >
    {/* Trazo de luz superior-izquierda */}
    <g
      transform="translate(-0.6 -0.6)"
      stroke="rgba(232, 238, 214, 0.22)"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {stems.map((d, idx) => (
        <path key={`hl-s-${idx}`} d={d} strokeWidth="1.45" />
      ))}
      {leaves.map((d, idx) => (
        <path key={`hl-l-${idx}`} d={d} strokeWidth="1.2" />
      ))}
      {veins.map((d, idx) => (
        <path
          key={`hl-v-${idx}`}
          d={d}
          strokeWidth="0.75"
          strokeOpacity="0.72"
        />
      ))}
    </g>

    {/* Trazo de sombra inferior-derecha */}
    <g
      transform="translate(0.6 0.6)"
      stroke="rgba(22, 27, 15, 0.36)"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {stems.map((d, idx) => (
        <path key={`sh-s-${idx}`} d={d} strokeWidth="1.45" />
      ))}
      {leaves.map((d, idx) => (
        <path key={`sh-l-${idx}`} d={d} strokeWidth="1.2" />
      ))}
      {veins.map((d, idx) => (
        <path
          key={`sh-v-${idx}`}
          d={d}
          strokeWidth="0.75"
          strokeOpacity="0.78"
        />
      ))}
    </g>
  </svg>
);

/* Rama larga asimétrica descendiendo suavemente por el lado derecho de la solapa superior */
const TOP_RIGHT_BRANCH = {
  viewBox: '0 0 320 340',
  stems: [
    'M 314 -4 C 282 42, 248 96, 206 150 C 170 196, 134 236, 94 274',
    'M 232 118 C 206 124, 178 136, 148 158',
    'M 264 68 C 276 92, 278 118, 268 148',
  ],
  leaves: [
    // Par superior cerca del borde derecho
    'M 290 28 C 270 16, 252 16, 238 26 C 254 36, 272 37, 290 28 Z',
    'M 282 40 C 296 54, 304 72, 302 90 C 288 78, 280 60, 282 40 Z',
    // Par medio-alto
    'M 256 76 C 234 64, 212 65, 194 78 C 212 89, 234 88, 256 76 Z',
    'M 268 148 C 254 166, 252 184, 258 202 C 271 186, 275 168, 268 148 Z',
    // Brote lateral interior
    'M 196 132 C 176 116, 156 112, 136 118 C 152 132, 174 136, 196 132 Z',
    'M 148 158 C 126 154, 106 162, 92 178 C 112 180, 132 172, 148 158 Z',
    'M 184 138 C 176 156, 162 172, 146 184 C 164 180, 178 164, 184 138 Z',
    // Par medio-bajo sobre el tallo principal
    'M 216 138 C 228 156, 230 176, 222 196 C 210 180, 207 158, 216 138 Z',
    'M 182 180 C 160 178, 138 186, 122 200 C 142 202, 164 194, 182 180 Z',
    'M 176 188 C 184 208, 182 228, 170 246 C 162 228, 164 206, 176 188 Z',
    // Par terminal delicado
    'M 140 228 C 118 228, 100 236, 86 250 C 104 252, 124 244, 140 228 Z',
    'M 134 236 C 138 256, 132 276, 118 292 C 114 272, 120 252, 134 236 Z',
    'M 94 274 C 76 284, 62 298, 52 316 C 72 308, 86 292, 94 274 Z',
  ],
  veins: [
    'M 288 28 C 272 26, 256 26, 242 26',
    'M 283 43 C 290 58, 296 72, 300 86',
    'M 253 76 C 234 76, 214 76, 198 78',
    'M 193 131 C 174 126, 156 122, 140 119',
    'M 146 159 C 128 164, 112 170, 96 176',
    'M 216 142 C 219 160, 221 176, 221 192',
    'M 179 182 C 160 187, 142 192, 126 198',
    'M 175 192 C 174 210, 173 226, 170 242',
    'M 137 230 C 120 236, 104 242, 90 248',
    'M 92 276 C 78 288, 66 300, 56 312',
  ],
} as const;

/* Pequeños brotes asomando desde el borde de la solapa izquierda */
const LEFT_SIDE_SPRIG = {
  viewBox: '0 0 210 260',
  stems: [
    'M -6 116 C 28 104, 64 92, 106 84',
    'M -4 152 C 30 162, 62 176, 94 196',
  ],
  leaves: [
    'M 24 106 C 36 86, 52 72, 72 64 C 64 84, 46 98, 24 106 Z',
    'M 42 100 C 56 114, 74 122, 94 124 C 80 108, 62 100, 42 100 Z',
    'M 68 92 C 80 74, 96 62, 116 56 C 106 74, 90 86, 68 92 Z',
    'M 106 84 C 124 76, 144 74, 162 80 C 144 88, 124 90, 106 84 Z',
    'M 28 162 C 48 150, 68 146, 88 150 C 70 162, 50 166, 28 162 Z',
    'M 54 174 C 58 194, 68 210, 84 222 C 82 202, 72 186, 54 174 Z',
    'M 94 196 C 112 200, 128 208, 142 222 C 124 220, 108 210, 94 196 Z',
  ],
  veins: [
    'M 28 103 C 42 88, 56 76, 69 67',
    'M 46 102 C 60 110, 76 117, 90 122',
    'M 72 89 C 86 76, 100 66, 113 59',
    'M 109 84 C 126 82, 142 80, 158 80',
    'M 32 161 C 50 156, 68 153, 84 151',
    'M 97 198 C 112 205, 126 212, 138 220',
  ],
} as const;

/* Brote asimétrico asomando desde el borde de la solapa derecha */
const RIGHT_SIDE_SPRIG = {
  viewBox: '0 0 210 260',
  stems: [
    'M 216 106 C 180 120, 144 138, 104 162',
    'M 164 128 C 146 106, 124 90, 96 78',
  ],
  leaves: [
    'M 186 118 C 170 100, 152 90, 132 86 C 144 104, 164 114, 186 118 Z',
    'M 176 124 C 166 144, 152 160, 134 170 C 144 150, 158 134, 176 124 Z',
    'M 142 140 C 122 134, 102 136, 84 146 C 104 152, 124 150, 142 140 Z',
    'M 104 162 C 86 168, 68 178, 54 192 C 74 188, 92 178, 104 162 Z',
    'M 134 102 C 126 82, 112 66, 94 56 C 98 76, 112 92, 134 102 Z',
    'M 96 78 C 78 68, 60 64, 42 68 C 58 78, 76 82, 96 78 Z',
  ],
  veins: [
    'M 182 116 C 166 104, 150 96, 136 89',
    'M 173 128 C 162 144, 150 156, 138 167',
    'M 138 141 C 120 142, 104 143, 88 145',
    'M 101 164 C 86 172, 72 180, 58 189',
    'M 93 77 C 76 74, 60 71, 46 69',
  ],
} as const;

/* Rama delicada en la esquina inferior izquierda de la solapa inferior */
const BOTTOM_LEFT_BRANCH = {
  viewBox: '0 0 340 240',
  stems: [
    'M -8 228 C 46 202, 104 172, 162 140 C 194 122, 224 106, 254 96',
    'M 92 178 C 132 186, 172 198, 212 214',
  ],
  leaves: [
    'M 34 206 C 46 184, 64 168, 86 158 C 76 180, 58 196, 34 206 Z',
    'M 58 194 C 78 206, 100 212, 122 210 C 102 196, 80 190, 58 194 Z',
    'M 102 172 C 114 150, 130 134, 152 124 C 142 146, 124 162, 102 172 Z',
    'M 142 150 C 162 158, 184 160, 206 154 C 186 144, 164 142, 142 150 Z',
    'M 178 130 C 188 108, 204 92, 224 82 C 216 104, 200 120, 178 130 Z',
    'M 212 112 C 232 120, 252 122, 272 116 C 254 106, 234 104, 212 112 Z',
    'M 254 96 C 274 86, 294 82, 314 84 C 296 96, 276 100, 254 96 Z',
    'M 146 192 C 164 180, 184 176, 204 180 C 186 192, 166 196, 146 192 Z',
    'M 212 214 C 230 216, 248 222, 264 232 C 246 232, 228 226, 212 214 Z',
  ],
  veins: [
    'M 38 202 C 54 186, 68 172, 82 162',
    'M 62 196 C 82 202, 100 206, 118 209',
    'M 106 168 C 120 152, 134 138, 148 128',
    'M 146 150 C 166 152, 184 153, 202 154',
    'M 182 126 C 194 110, 208 96, 221 86',
    'M 257 95 C 276 91, 294 88, 310 85',
    'M 150 191 C 168 186, 184 183, 200 181',
  ],
} as const;

/* Rama delicada asimétrica en la esquina inferior derecha de la solapa inferior */
const BOTTOM_RIGHT_BRANCH = {
  viewBox: '0 0 320 220',
  stems: [
    'M 328 208 C 278 184, 226 156, 174 130 C 144 116, 116 104, 88 98',
    'M 232 160 C 198 168, 164 178, 132 194',
  ],
  leaves: [
    'M 284 186 C 272 164, 256 148, 234 138 C 244 160, 262 176, 284 186 Z',
    'M 260 174 C 240 186, 218 192, 196 190 C 216 176, 238 170, 260 174 Z',
    'M 212 150 C 200 128, 184 112, 162 104 C 172 126, 190 140, 212 150 Z',
    'M 172 130 C 152 138, 130 140, 110 134 C 130 124, 152 122, 172 130 Z',
    'M 134 112 C 122 92, 106 78, 86 70 C 96 90, 112 104, 134 112 Z',
    'M 88 98 C 68 90, 48 88, 30 94 C 48 102, 68 104, 88 98 Z',
    'M 178 174 C 160 162, 140 160, 120 166 C 138 176, 158 178, 178 174 Z',
    'M 132 194 C 114 198, 98 206, 84 216 C 102 214, 118 206, 132 194 Z',
  ],
  veins: [
    'M 280 182 C 266 166, 252 152, 238 142',
    'M 256 176 C 236 182, 218 186, 200 189',
    'M 208 146 C 194 130, 180 116, 166 108',
    'M 168 130 C 150 132, 132 133, 114 134',
    'M 85 98 C 66 95, 48 93, 34 94',
    'M 174 173 C 156 169, 140 167, 124 166',
  ],
} as const;

/**
 * Sello de lacre orgánico en borgoña profundo con monograma M & G
 * troquelado tono sobre tono (borgoña sobre borgoña).
 */
const OrganicBurgundyWaxSeal: React.FC = () => {
  const uid = useId().replace(/:/g, '');
  const waxBodyGradId = `wax-body-${uid}`;
  const waxRimGradId = `wax-rim-${uid}`;
  const waxWellGradId = `wax-well-${uid}`;
  const waxSpecGradId = `wax-spec-${uid}`;
  const monogramGradId = `wax-mono-${uid}`;
  const wellClipId = `wax-well-clip-${uid}`;

  return (
    <svg
      viewBox="0 0 200 200"
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none w-full h-full overflow-visible editorial-organic-wax-seal"
    >
      <defs>
        {/* Cuerpo orgánico de cera derretida en borgoña profundo */}
        <radialGradient
          id={waxBodyGradId}
          cx="34%"
          cy="28%"
          r="72%"
          fx="30%"
          fy="24%"
        >
          <stop offset="0%" stopColor="#772636" />
          <stop offset="32%" stopColor="#631C2B" />
          <stop offset="66%" stopColor="#4B111C" />
          <stop offset="100%" stopColor="#2D070F" />
        </radialGradient>

        {/* Borde grueso moldeado por la presión del cuño */}
        <linearGradient id={waxRimGradId} x1="15%" y1="12%" x2="86%" y2="88%">
          <stop offset="0%" stopColor="#893446" stopOpacity="0.62" />
          <stop offset="34%" stopColor="#5D1A28" stopOpacity="0.24" />
          <stop offset="72%" stopColor="#380912" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#23040A" stopOpacity="0.72" />
        </linearGradient>

        {/* Hueco interior hundido por el cuño de bronce */}
        <radialGradient id={waxWellGradId} cx="64%" cy="66%" r="68%">
          <stop offset="0%" stopColor="#621C2B" />
          <stop offset="52%" stopColor="#4E121D" />
          <stop offset="86%" stopColor="#3B0B14" />
          <stop offset="100%" stopColor="#2A060D" />
        </radialGradient>

        {/* Reflejo especular suave sobre el labio superior izquierdo de la cera */}
        <linearGradient id={waxSpecGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#9B4658" stopOpacity="0.52" />
          <stop offset="55%" stopColor="#7A2A3B" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#4E121D" stopOpacity="0" />
        </linearGradient>

        {/* Relieve troquelado tono sobre tono para el monograma M & G */}
        <linearGradient id={monogramGradId} x1="20%" y1="12%" x2="82%" y2="88%">
          <stop offset="0%" stopColor="#7A2B3C" />
          <stop offset="48%" stopColor="#5F1B29" />
          <stop offset="100%" stopColor="#470F1A" />
        </linearGradient>

        <clipPath id={wellClipId}>
          <circle cx="100" cy="100" r="61" />
        </clipPath>
      </defs>

      {/* Silueta orgánica irregular de cera derretida (contorno hand-poured) */}
      <path
        d="M 103 10
           C 122 9, 140 15, 155 26
           C 169 36, 181 48, 187 65
           C 193 82, 193 102, 188 120
           C 183 137, 178 153, 165 166
           C 152 179, 134 188, 115 190
           C 97 192, 79 191, 62 184
           C 44 176, 28 164, 19 147
           C 10 130, 9 110, 12 91
           C 15 73, 18 54, 31 39
           C 44 24, 62 16, 82 12
           C 89 11, 96 10, 103 10 Z"
        fill={`url(#${waxBodyGradId})`}
      />

      {/* Labio exterior elevado de cera desplazada por el sello */}
      <path
        d="M 102 18
           C 120 17, 136 22, 150 32
           C 163 41, 173 53, 179 68
           C 184 83, 184 101, 180 118
           C 175 133, 169 148, 158 159
           C 146 171, 130 179, 113 181
           C 97 183, 81 182, 65 175
           C 49 168, 36 157, 27 142
           C 19 127, 18 109, 21 92
           C 23 75, 27 58, 38 45
           C 50 31, 66 24, 84 20
           C 90 19, 96 18, 102 18 Z"
        fill="none"
        stroke={`url(#${waxRimGradId})`}
        strokeWidth="7.5"
      />

      {/* Brillo especular orgánico sobre el borde superior-izquierdo */}
      <path
        d="M 38 56 C 48 37, 68 25, 92 22 C 110 20, 126 23, 139 30"
        fill="none"
        stroke={`url(#${waxSpecGradId})`}
        strokeWidth="4.2"
        strokeLinecap="round"
      />

      {/* Sombra sutil del reborde exterior contra el anillo interior */}
      <circle
        cx="100"
        cy="100"
        r="65.5"
        fill="none"
        stroke="#27050C"
        strokeOpacity="0.52"
        strokeWidth="2.4"
      />

      {/* Aro interior hundido (hueco prensado del sello) */}
      <circle cx="100" cy="100" r="61" fill={`url(#${waxWellGradId})`} />

      {/* Biseles internos del hueco hundido (sombra superior-izquierda + luz inferior-derecha) */}
      <g clipPath={`url(#${wellClipId})`}>
        <circle
          cx="102.5"
          cy="102.5"
          r="61"
          fill="none"
          stroke="#22040A"
          strokeOpacity="0.72"
          strokeWidth="5"
        />
        <circle
          cx="97.5"
          cy="97.5"
          r="61"
          fill="none"
          stroke="#873143"
          strokeOpacity="0.42"
          strokeWidth="3.2"
        />
      </g>

      {/* Filete interior fino troquelado tono sobre tono */}
      <circle
        cx="100.7"
        cy="100.7"
        r="53.5"
        fill="none"
        stroke="#25050B"
        strokeOpacity="0.58"
        strokeWidth="1.2"
      />
      <circle
        cx="99.4"
        cy="99.4"
        r="53.5"
        fill="none"
        stroke="#863042"
        strokeOpacity="0.48"
        strokeWidth="1.1"
      />

      {/* Monograma M & G troquelado en relieve borgoña sobre borgoña */}
      <g textAnchor="middle" dominantBaseline="central">
        {/* Capa 1: Sombra profunda inferior-derecha */}
        <g transform="translate(1.3 1.6)" fill="#24040A" fillOpacity="0.86">
          <text
            x="67"
            y="101"
            fontFamily="'Cormorant Garamond', 'Playfair Display', Georgia, serif"
            fontSize="37"
            fontWeight="500"
          >
            M
          </text>
          <text
            x="101"
            y="102"
            fontFamily="'Cormorant Garamond', 'Playfair Display', Georgia, serif"
            fontSize="26"
            fontStyle="italic"
            fontWeight="500"
          >
            &amp;
          </text>
          <text
            x="134"
            y="101"
            fontFamily="'Cormorant Garamond', 'Playfair Display', Georgia, serif"
            fontSize="37"
            fontWeight="500"
          >
            G
          </text>
        </g>

        {/* Capa 2: Bisel de luz borgoña suave superior-izquierda */}
        <g transform="translate(-0.9 -1.0)" fill="#8E3849" fillOpacity="0.78">
          <text
            x="67"
            y="101"
            fontFamily="'Cormorant Garamond', 'Playfair Display', Georgia, serif"
            fontSize="37"
            fontWeight="500"
          >
            M
          </text>
          <text
            x="101"
            y="102"
            fontFamily="'Cormorant Garamond', 'Playfair Display', Georgia, serif"
            fontSize="26"
            fontStyle="italic"
            fontWeight="500"
          >
            &amp;
          </text>
          <text
            x="134"
            y="101"
            fontFamily="'Cormorant Garamond', 'Playfair Display', Georgia, serif"
            fontSize="37"
            fontWeight="500"
          >
            G
          </text>
        </g>

        {/* Capa 3: Cuerpo satinado en relieve borgoña */}
        <g
          fill={`url(#${monogramGradId})`}
          stroke="#7F2D3E"
          strokeOpacity="0.34"
          strokeWidth="0.35"
        >
          <text
            x="67"
            y="101"
            fontFamily="'Cormorant Garamond', 'Playfair Display', Georgia, serif"
            fontSize="37"
            fontWeight="500"
          >
            M
          </text>
          <text
            x="101"
            y="102"
            fontFamily="'Cormorant Garamond', 'Playfair Display', Georgia, serif"
            fontSize="26"
            fontStyle="italic"
            fontWeight="500"
          >
            &amp;
          </text>
          <text
            x="134"
            y="101"
            fontFamily="'Cormorant Garamond', 'Playfair Display', Georgia, serif"
            fontSize="37"
            fontWeight="500"
          >
            G
          </text>
        </g>
      </g>
    </svg>
  );
};

export const WaxSealEntrance: React.FC = () => {
  const {
    guest,
    isOpened,
    isOpening,
    startEnvelopeOpening,
    completeEnvelopeOpen,
    unlockAndPlayAudio,
  } = useGuest();

  const prefersReducedMotion = useReducedMotion();
  const hasCompletedRef = useRef(false);

  const finalizeOpen = useCallback(() => {
    if (hasCompletedRef.current) return;
    hasCompletedRef.current = true;
    completeEnvelopeOpen();
  }, [completeEnvelopeOpen]);

  // Respaldo determinista si el navegador suspende frames en segundo plano
  useEffect(() => {
    if (!isOpening || isOpened) return;

    const timeoutMs = prefersReducedMotion
      ? REDUCED_FALLBACK_TIMEOUT_MS
      : FULL_FALLBACK_TIMEOUT_MS;

    const timerId = window.setTimeout(() => {
      finalizeOpen();
    }, timeoutMs);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [finalizeOpen, isOpened, isOpening, prefersReducedMotion]);

  if (isOpened) {
    return null;
  }

  const handleSealClick = () => {
    if (isOpening || isOpened) return;

    // 1. Desbloqueo síncrono de audio DENTRO del gesto de usuario (requerido por Safari iOS)
    unlockAndPlayAudio();

    // 2. Disparar secuencia de apertura realista hacia arriba
    startEnvelopeOpening();
  };

  const recipientName = guest?.nombreMostrar?.trim() ?? '';

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Sobre de invitación de boda de Montse y Gerardo"
      data-testid="wax-seal-entrance"
      initial={{ opacity: 1 }}
      animate={
        isOpening && prefersReducedMotion ? { opacity: 0 } : { opacity: 1 }
      }
      transition={
        prefersReducedMotion
          ? { duration: 0.35, ease: 'easeOut' }
          : { duration: 0.15 }
      }
      onAnimationComplete={() => {
        if (isOpening && prefersReducedMotion) {
          finalizeOpen();
        }
      }}
      className={`fixed inset-0 z-50 h-[100dvh] w-full overflow-hidden select-none ${
        isOpening ? 'pointer-events-none' : ''
      }`}
    >
      {/* Cuerpo completo del sobre: Tiempo 3 (0.58s - 1.25s) desciende y se desvanece suavemente */}
      <motion.div
        data-testid="envelope-body"
        initial={{ y: '0%', opacity: 1 }}
        animate={
          isOpening && !prefersReducedMotion
            ? { y: '100%', opacity: 0 }
            : { y: '0%', opacity: 1 }
        }
        transition={{
          delay: prefersReducedMotion ? 0 : 0.58,
          duration: prefersReducedMotion ? 0 : 0.67,
          ease: EDITORIAL_EASE,
        }}
        onAnimationComplete={() => {
          if (isOpening && !prefersReducedMotion) {
            finalizeOpen();
          }
        }}
        className="relative h-full w-full editorial-envelope-stage transform-gpu will-change-transform"
      >
        {/* Solapa Izquierda */}
        <div
          aria-hidden="true"
          data-testid="envelope-flap-left"
          className="pointer-events-none absolute inset-0 z-10 editorial-envelope-flap-left-wrap"
        >
          <div className="relative h-full w-full editorial-envelope-flap-left editorial-olive-paper-left">
            <div className="pointer-events-none absolute inset-0 editorial-olive-paper-grain" />

            {/* Micro-bisel de luz sobre los pliegues diagonales */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <polyline
                points="0,0 52,50 0,100"
                fill="none"
                stroke="rgba(232, 238, 214, 0.13)"
                strokeWidth="0.35"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            {/* Brotes en relieve en seco asomando desde el borde izquierdo */}
            <BlindEmbossArtwork
              viewBox={LEFT_SIDE_SPRIG.viewBox}
              stems={LEFT_SIDE_SPRIG.stems}
              leaves={LEFT_SIDE_SPRIG.leaves}
              veins={LEFT_SIDE_SPRIG.veins}
              className="absolute left-0 top-[25%] sm:top-[22%] w-[32%] sm:w-[21%] max-w-[260px] h-auto"
            />
          </div>
        </div>

        {/* Solapa Derecha */}
        <div
          aria-hidden="true"
          data-testid="envelope-flap-right"
          className="pointer-events-none absolute inset-0 z-10 editorial-envelope-flap-right-wrap"
        >
          <div className="relative h-full w-full editorial-envelope-flap-right editorial-olive-paper-right">
            <div className="pointer-events-none absolute inset-0 editorial-olive-paper-grain" />

            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <polyline
                points="100,0 48,50 100,100"
                fill="none"
                stroke="rgba(232, 238, 214, 0.13)"
                strokeWidth="0.35"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            {/* Brote asimétrico en relieve en seco asomando desde el borde derecho */}
            <BlindEmbossArtwork
              viewBox={RIGHT_SIDE_SPRIG.viewBox}
              stems={RIGHT_SIDE_SPRIG.stems}
              leaves={RIGHT_SIDE_SPRIG.leaves}
              veins={RIGHT_SIDE_SPRIG.veins}
              className="absolute right-0 top-[35%] sm:top-[32%] w-[32%] sm:w-[21%] max-w-[260px] h-auto"
            />
          </div>
        </div>

        {/* Solapa Inferior */}
        <div
          aria-hidden="true"
          data-testid="envelope-flap-bottom"
          className="pointer-events-none absolute inset-0 z-20 editorial-envelope-flap-bottom-wrap"
        >
          <div className="relative h-full w-full editorial-envelope-flap-bottom editorial-olive-paper-bottom">
            <div className="pointer-events-none absolute inset-0 editorial-olive-paper-grain" />

            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <polyline
                points="0,100 50,45 100,100"
                fill="none"
                stroke="rgba(232, 238, 214, 0.14)"
                strokeWidth="0.4"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            {/* Dos ramas delicadas en las esquinas inferiores */}
            <BlindEmbossArtwork
              viewBox={BOTTOM_LEFT_BRANCH.viewBox}
              stems={BOTTOM_LEFT_BRANCH.stems}
              leaves={BOTTOM_LEFT_BRANCH.leaves}
              veins={BOTTOM_LEFT_BRANCH.veins}
              className="absolute bottom-0 left-0 w-[46%] sm:w-[34%] max-w-[430px] h-auto"
            />
            <BlindEmbossArtwork
              viewBox={BOTTOM_RIGHT_BRANCH.viewBox}
              stems={BOTTOM_RIGHT_BRANCH.stems}
              leaves={BOTTOM_RIGHT_BRANCH.leaves}
              veins={BOTTOM_RIGHT_BRANCH.veins}
              className="absolute bottom-0 right-0 w-[44%] sm:w-[32%] max-w-[400px] h-auto"
            />
          </div>
        </div>

        {/* Solapa Superior Móvil 3D: Tiempo 2 (0.14s - 0.82s) gira 180deg hacia arriba */}
        <motion.div
          data-testid="envelope-flap-top"
          initial={{ rotateX: 0 }}
          animate={
            isOpening && !prefersReducedMotion ? { rotateX: 180 } : { rotateX: 0 }
          }
          transition={{
            delay: prefersReducedMotion ? 0 : 0.14,
            duration: prefersReducedMotion ? 0 : 0.68,
            ease: EDITORIAL_EASE,
          }}
          className="pointer-events-none absolute inset-0 z-30 editorial-envelope-flap-hinge transform-gpu will-change-transform"
        >
          {/* Cara Delantera (Papel algodón verde oliva + relieve en seco + destinatario) */}
          <div className="absolute inset-0 editorial-envelope-face-front">
            <div className="h-full w-full editorial-envelope-flap-top-wrap">
              <div className="relative h-full w-full editorial-envelope-flap-top editorial-olive-paper-top">
                <div className="pointer-events-none absolute inset-0 editorial-olive-paper-grain" />

                {/* Micro-bisel del pliegue diagonal superior */}
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                >
                  <polyline
                    points="0,0 50,53 100,0"
                    fill="none"
                    stroke="rgba(232, 238, 214, 0.16)"
                    strokeWidth="0.45"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>

                {/* Rama larga de olivo en relieve en seco descendiendo por el lado derecho */}
                <BlindEmbossArtwork
                  viewBox={TOP_RIGHT_BRANCH.viewBox}
                  stems={TOP_RIGHT_BRANCH.stems}
                  leaves={TOP_RIGHT_BRANCH.leaves}
                  veins={TOP_RIGHT_BRANCH.veins}
                  className="absolute -right-1 sm:right-0 top-0 w-[25%] sm:w-[25%] md:w-[23%] max-w-[340px] h-auto"
                />

                {/* Personalización del invitado anclada en el tercio superior ancho (sin fecha) */}
                {recipientName && (
                  <div className="pointer-events-none absolute inset-x-0 top-[9%] sm:top-[11%] z-10 flex flex-col items-center text-center px-6">
                    <div className="w-full max-w-[60%] sm:max-w-[46%] md:max-w-[40%]">
                      <p className="font-sans text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.34em] editorial-envelope-letterpress opacity-85">
                        Para
                      </p>
                      <p
                        data-testid="envelope-recipient-name"
                        className="mt-2 sm:mt-2.5 font-script text-[1.75rem] sm:text-4xl md:text-[2.75rem] font-normal leading-[1.15] text-balance editorial-envelope-letterpress"
                      >
                        {recipientName}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Cara Trasera (Forro interior en papel algodón crema #F2ECE1 visible al cruzar 90deg) */}
          <div
            aria-hidden="true"
            className="absolute inset-0 editorial-envelope-face-back"
          >
            <div className="h-full w-full editorial-envelope-flap-back-wrap">
              <div className="relative h-full w-full editorial-envelope-flap-top-back editorial-envelope-lining-cream">
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                >
                  <polyline
                    points="0,100 50,47 100,100"
                    fill="none"
                    stroke="rgba(45, 35, 30, 0.14)"
                    strokeWidth="0.4"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Sello de Lacre Orgánico Borgoña (Tiempo 1: 0.0s - 0.28s) en el vértice central */}
        <div className="absolute left-1/2 top-[51%] z-40 -translate-x-1/2 -translate-y-1/2">
          <motion.button
            type="button"
            onClick={handleSealClick}
            disabled={isOpening}
            initial={{ opacity: 1, scale: 1, y: 0 }}
            whileHover={
              prefersReducedMotion || isOpening ? undefined : { scale: 1.035 }
            }
            whileTap={
              prefersReducedMotion || isOpening ? undefined : { scale: 0.96 }
            }
            animate={
              isOpening && !prefersReducedMotion
                ? { opacity: 0, scale: 0.9, y: -8 }
                : { opacity: 1, scale: 1, y: 0 }
            }
            transition={{
              duration: prefersReducedMotion ? 0 : 0.28,
              ease: EDITORIAL_EASE,
            }}
            aria-label="Abrir invitación de Montse y Gerardo"
            className="group relative flex h-32 w-32 sm:h-36 sm:w-36 cursor-pointer items-center justify-center rounded-full transform-gpu will-change-transform focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cream disabled:cursor-default"
          >
            <OrganicBurgundyWaxSeal />
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
};
