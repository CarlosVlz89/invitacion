import React, { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { getEditorialAsset } from '../../config/editorialAssets';
import { MonogramMG } from './MonogramMG';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const ScratchCameo: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [photoFailed, setPhotoFailed] = useState<boolean>(false);

  const cameoAsset = getEditorialAsset('coupleCameoPhoto');
  const cameoSrc = !photoFailed ? cameoAsset.resolvedSrc : null;

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], ['-4%', '4%']);

  return (
    <figure
      ref={containerRef}
      data-testid="arch-photo-figure"
      className="relative mx-auto w-[264px] sm:w-[296px] max-w-full aspect-[3/4] rounded-t-full rounded-b-[4px] overflow-hidden bg-burgundy-hover editorial-arch-shadow isolate"
    >
      {/* Micro-paralaje vertical sutil en GPU (desactivado con prefers-reduced-motion) */}
      <motion.div
        style={prefersReducedMotion ? undefined : { y: parallaxY }}
        className="w-full h-full transform-gpu will-change-transform"
      >
        {/* Revelado analógico tipo darkroom al entrar en vista */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0.88, scale: 1.05 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 1.25,
            ease: EDITORIAL_EASE,
          }}
          className="w-full h-full transform-gpu will-change-transform"
        >
          {cameoSrc ? (
            <img
              src={cameoSrc}
              alt={cameoAsset.alt}
              width={cameoAsset.recommendedDimensions.width}
              height={cameoAsset.recommendedDimensions.height}
              loading="lazy"
              decoding="async"
              onError={() => setPhotoFailed(true)}
              className={
                prefersReducedMotion
                  ? 'block w-full h-full object-cover object-center select-none'
                  : 'block w-full h-full object-cover object-center select-none scale-[1.09]'
              }
            />
          ) : (
            <div className="w-full h-full editorial-cameo-placeholder flex flex-col items-center justify-center px-6 py-8 text-espresso select-none">
              <MonogramMG className="w-20 h-20 text-burgundy mb-3" decorative />
              <span className="block font-script text-3xl text-espresso leading-none">
                Montse &amp; Gerardo
              </span>
              <span className="block text-[10px] uppercase tracking-[0.26em] text-mocha font-sans pt-2">
                17 · 07 · 2027
              </span>
            </div>
          )}
        </motion.div>
      </motion.div>

      {/* Hoja translúcida de papel vegetal que se desliza automáticamente al hacer scroll */}
      {!prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          data-testid="arch-vellum-veil"
          initial={{ x: '0%', y: '0%', rotate: 0, opacity: 0.92 }}
          whileInView={{ x: '105%', y: '-4%', rotate: 3, opacity: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1.35, ease: EDITORIAL_EASE }}
          className="pointer-events-none absolute inset-0 z-10 origin-top-right editorial-vellum-veil transform-gpu will-change-transform"
        />
      )}

      {/* Doble filete interior finísimo en oro viejo abrazando la fotografía */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[8px] z-20 rounded-t-full rounded-b-[2px] border border-[#E6D2A2]/55 editorial-arch-hairline"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[13px] z-20 rounded-t-full rounded-b-[1px] border border-[#E6D2A2]/25 editorial-arch-hairline"
      />
    </figure>
  );
};
