import React, { useRef, useState } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { getEditorialAsset } from '../../config/editorialAssets';
import { MonogramMG } from './MonogramMG';

const SILK_VEIL_SPRING_CONFIG = {
  stiffness: 110,
  damping: 24,
  mass: 0.35,
} as const;

export const ScratchCameo: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [photoFailed, setPhotoFailed] = useState<boolean>(false);

  const cameoAsset = getEditorialAsset('coupleCameoPhoto');
  const cameoSrc = !photoFailed ? cameoAsset.resolvedSrc : null;

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 85%', 'center 48%'],
  });

  const smoothProgress = useSpring(scrollYProgress, SILK_VEIL_SPRING_CONFIG);

  const veilOpacity = useTransform(smoothProgress, [0.05, 0.9], [0.82, 0]);
  const photoScale = useTransform(smoothProgress, [0, 1], [1.045, 1]);
  const photoOpacity = useTransform(smoothProgress, [0, 0.45], [0.78, 1]);

  return (
    <figure
      ref={containerRef}
      data-testid="portrait-photo-figure"
      className="relative w-full max-w-[290px] sm:max-w-[340px] mx-auto p-2.5 sm:p-3 border border-[#E6D2A2]/40 bg-transparent editorial-portrait-frame"
    >
      {/* Ventana fotográfica vertical 4:5 apoyada directamente sobre el borgoña */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#350D13] editorial-portrait-shadow">
        <motion.div
          style={
            prefersReducedMotion
              ? undefined
              : { scale: photoScale, opacity: photoOpacity }
          }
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
              className="block w-full h-full object-cover object-[50%_30%] select-none editorial-fineart-photo-warm"
            />
          ) : (
            <div className="w-full h-full editorial-cameo-placeholder flex flex-col items-center justify-center px-6 py-8 text-espresso select-none">
              <MonogramMG className="w-20 h-20 text-burgundy mb-3" decorative />
              <span className="block font-script text-4xl text-espresso leading-none">
                Montse &amp; Gerardo
              </span>
              <span className="block text-xs uppercase tracking-[0.2em] text-mocha font-sans pt-2">
                17 · 07 · 2027
              </span>
            </div>
          )}
        </motion.div>

        {/* Velo uniforme translúcido de papel de seda ligado al scroll (omitido en reduced-motion) */}
        {!prefersReducedMotion && (
          <motion.div
            aria-hidden="true"
            data-testid="portrait-silk-veil"
            style={{ opacity: veilOpacity }}
            className="pointer-events-none absolute inset-0 z-10 editorial-silk-veil transform-gpu will-change-transform"
          />
        )}
      </div>
    </figure>
  );
};
