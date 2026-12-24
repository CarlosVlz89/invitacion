import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from 'framer-motion';
import { getEditorialAsset } from '../../config/editorialAssets';
import { MonogramMG } from './MonogramMG';

const RACK_FOCUS_EASE: [number, number, number, number] = [0.37, 0, 0.63, 1];
const RACK_FOCUS_DURATION_S = 4.5;
const AUTO_FOCUS_DELAY_MS = 150;

export interface ScratchCameoProps {
  readonly shouldReveal?: boolean;
}

export const ScratchCameo: React.FC<ScratchCameoProps> = ({ shouldReveal }) => {
  const containerRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [photoFailed, setPhotoFailed] = useState<boolean>(false);
  const [isFocused, setIsFocused] = useState<boolean>(() =>
    Boolean(prefersReducedMotion),
  );

  const cameoAsset = getEditorialAsset('coupleCameoPhoto');
  const cameoSrc = !photoFailed ? cameoAsset.resolvedSrc : null;
  const isSelfInView = useInView(containerRef, { once: true, amount: 0.15 });
  const isRevealTriggered = shouldReveal ?? isSelfInView;

  // Sincronización defensiva si prefers-reduced-motion cambia a activo
  useEffect(() => {
    if (prefersReducedMotion) {
      setIsFocused(true);
    }
  }, [prefersReducedMotion]);

  // Enfoque analógico automático tras 0.15 s desde que entra la Cuenta Regresiva
  useEffect(() => {
    if (isFocused || prefersReducedMotion || !isRevealTriggered || !cameoSrc) {
      return;
    }

    const timerId = window.setTimeout(() => {
      setIsFocused(true);
    }, AUTO_FOCUS_DELAY_MS);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [cameoSrc, isFocused, isRevealTriggered, prefersReducedMotion]);

  const effectiveFocused = isFocused || Boolean(prefersReducedMotion);

  return (
    <figure
      ref={containerRef}
      data-testid="portrait-photo-figure"
      data-rack-focused={effectiveFocused ? 'true' : 'false'}
      className="relative w-full max-w-[290px] sm:max-w-[340px] mx-auto p-2.5 sm:p-3 border border-[#E6D2A2]/40 bg-transparent editorial-portrait-frame"
    >
      {/* Ventana fotográfica vertical 4:5 apoyada directamente sobre el borgoña */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#350D13] editorial-portrait-shadow">
        {cameoSrc ? (
          <>
            {/* Capa base (100% nítida): asentamiento óptico contemplativo en GPU */}
            <motion.img
              src={cameoSrc}
              alt={cameoAsset.alt}
              width={cameoAsset.recommendedDimensions.width}
              height={cameoAsset.recommendedDimensions.height}
              loading="lazy"
              decoding="async"
              onError={() => setPhotoFailed(true)}
              initial={false}
              animate={
                prefersReducedMotion
                  ? { scale: 1 }
                  : { scale: effectiveFocused ? 1 : 1.035 }
              }
              transition={{
                duration: prefersReducedMotion ? 0 : RACK_FOCUS_DURATION_S,
                ease: RACK_FOCUS_EASE,
              }}
              className="block w-full h-full object-cover object-[50%_30%] select-none editorial-fineart-photo-warm transform-gpu will-change-transform"
            />

            {/* Capa superior con blur estático (0 KB extra): solo anima opacity 1 -> 0 en GPU */}
            <AnimatePresence>
              {!effectiveFocused && (
                <motion.div
                  key="rackfocus-blur"
                  aria-hidden="true"
                  data-testid="portrait-blur-layer"
                  initial={{ opacity: 1 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: RACK_FOCUS_DURATION_S,
                    ease: RACK_FOCUS_EASE,
                  }}
                  className="pointer-events-none absolute inset-0 z-10 overflow-hidden transform-gpu will-change-transform"
                >
                  <img
                    src={cameoSrc}
                    alt=""
                    width={cameoAsset.recommendedDimensions.width}
                    height={cameoAsset.recommendedDimensions.height}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="block w-full h-full object-cover object-[50%_30%] select-none editorial-rackfocus-blur-layer"
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </>
        ) : (
          <div className="w-full h-full editorial-cameo-placeholder flex flex-col items-center justify-center px-6 py-8 text-espresso select-none">
            <MonogramMG className="w-20 h-20 text-burgundy mb-3" decorative />
            <span className="block font-script text-4xl text-espresso leading-none">
              Montserrat{' '}
              <span className="font-serif italic font-normal text-[0.78em] leading-none mx-[0.12em]">
                &amp;
              </span>{' '}
              Gerardo
            </span>
            <span className="block text-xs uppercase tracking-[0.2em] text-mocha font-sans pt-2">
              17 · 07 · 2027
            </span>
          </div>
        )}
      </div>
    </figure>
  );
};
