import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { getEditorialAsset } from '../../config/editorialAssets';
import { MonogramMG } from './MonogramMG';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const ScratchCameo: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [isRevealed, setIsRevealed] = useState<boolean>(false);
  const [photoFailed, setPhotoFailed] = useState<boolean>(false);
  const [supportsHover, setSupportsHover] = useState<boolean>(false);

  const cameoAsset = getEditorialAsset('coupleCameoPhoto');
  const cameoSrc = !photoFailed ? cameoAsset.resolvedSrc : null;

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return undefined;
    }

    const mediaQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const handleChange = (event?: MediaQueryListEvent) => {
      setSupportsHover(event ? event.matches : mediaQuery.matches);
    };

    handleChange();

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }

    return undefined;
  }, []);

  const handleToggle = () => {
    setIsRevealed((previous) => !previous);
  };

  const buttonLabel = isRevealed
    ? 'Voltear tarjeta al reverso con monograma'
    : 'Voltear tarjeta para descubrir la fotografía de Montse y Gerardo';

  const frontFaceContent = (
    <>
      {/* Doble filete interior arquitectónico en arco tono oro viejo / pergamino */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[9px] rounded-t-full rounded-b-[2px] border border-[#CBBFA9]/85 editorial-arch-hairline"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[14px] rounded-t-full rounded-b-[1px] border border-[#CBBFA9]/45 editorial-arch-hairline"
      />

      {/* Composición central en papel algodón con monograma y fecha */}
      <span className="relative z-10 flex-1 w-full flex flex-col items-center justify-center px-6 pt-12 pb-2">
        <span
          aria-hidden="true"
          className="flex items-center justify-center gap-2.5 w-24"
        >
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#CBBFA9]/90" />
          <span className="w-1.5 h-1.5 rotate-45 border border-[#B9A88E]" />
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#CBBFA9]/90" />
        </span>

        <span className="mt-6 font-display text-[2.35rem] sm:text-[2.65rem] font-normal tracking-[0.14em] pl-[0.14em] leading-none text-burgundy editorial-letterpress">
          M &amp; G
        </span>

        <span
          aria-hidden="true"
          className="mt-5 w-10 h-px editorial-debossed-rule-x"
        />

        <span className="mt-4 font-sans text-[10px] sm:text-[11px] uppercase tracking-[0.28em] pl-[0.28em] text-mocha font-medium">
          17 · 07 · 2027
        </span>
      </span>

      {/* Pista visual discreta en la zona inferior interna */}
      <span className="relative z-10 w-full pb-7 sm:pb-8 px-6">
        <span className="inline-block font-sans text-[9px] sm:text-[10px] uppercase tracking-[0.22em] pl-[0.22em] text-mocha font-medium editorial-tap-hint-pulse">
          TOCA PARA DESCUBRIR
        </span>
      </span>
    </>
  );

  const backFaceContent = (
    <>
      {cameoSrc ? (
        <img
          src={cameoSrc}
          alt={cameoAsset.alt}
          width={cameoAsset.recommendedDimensions.width}
          height={cameoAsset.recommendedDimensions.height}
          loading="lazy"
          decoding="async"
          onError={() => setPhotoFailed(true)}
          className="block w-full h-full object-cover object-center select-none"
        />
      ) : (
        <span className="w-full h-full editorial-cameo-placeholder flex flex-col items-center justify-center px-6 py-8 text-espresso select-none">
          <MonogramMG className="w-20 h-20 text-burgundy mb-3" decorative />
          <span className="block font-script text-3xl text-espresso leading-none">
            Montse &amp; Gerardo
          </span>
          <span className="block text-[10px] uppercase tracking-[0.26em] text-mocha font-sans pt-2">
            17 · 07 · 2027
          </span>
        </span>
      )}

      {/* Doble filete interior finísimo en oro viejo abrazando la fotografía */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[8px] rounded-t-full rounded-b-[2px] border border-[#E6D2A2]/55 editorial-arch-hairline"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[12px] rounded-t-full rounded-b-[1px] border border-[#E6D2A2]/25 editorial-arch-hairline"
      />
    </>
  );

  return (
    <div className="w-full flex flex-col items-center text-center">
      <motion.button
        type="button"
        onClick={handleToggle}
        data-testid="arch-photo-flip-button"
        data-revealed={isRevealed ? 'true' : 'false'}
        aria-pressed={isRevealed}
        aria-label={buttonLabel}
        whileHover={
          !prefersReducedMotion && supportsHover
            ? { y: -4, scale: 1.015 }
            : undefined
        }
        whileTap={!prefersReducedMotion ? { scale: 0.985 } : undefined}
        transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
        className="group relative block w-[264px] sm:w-[296px] max-w-full aspect-[3/4] rounded-t-full rounded-b-[4px] cursor-pointer select-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E6D2A2]"
      >
        {prefersReducedMotion ? (
          <span className="relative block w-full h-full">
            <motion.span
              aria-hidden={isRevealed}
              initial={false}
              animate={{ opacity: isRevealed ? 0 : 1 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className={`absolute inset-0 w-full h-full rounded-t-full rounded-b-[4px] overflow-hidden editorial-cotton-paper editorial-arch-shadow flex flex-col items-center justify-between ${
                isRevealed ? 'pointer-events-none' : ''
              }`}
            >
              {frontFaceContent}
            </motion.span>

            <motion.span
              aria-hidden={!isRevealed}
              initial={false}
              animate={{ opacity: isRevealed ? 1 : 0 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className={`absolute inset-0 w-full h-full rounded-t-full rounded-b-[4px] overflow-hidden bg-burgundy-hover editorial-arch-shadow block ${
                isRevealed ? '' : 'pointer-events-none'
              }`}
            >
              {backFaceContent}
            </motion.span>
          </span>
        ) : (
          <span className="block w-full h-full perspective-1200">
            <motion.span
              initial={false}
              animate={{ rotateY: isRevealed ? 180 : 0 }}
              transition={{ duration: 0.85, ease: EDITORIAL_EASE }}
              className="relative block w-full h-full transform-style-3d will-change-transform"
            >
              <span
                aria-hidden={isRevealed}
                className="absolute inset-0 w-full h-full editorial-flip-front rounded-t-full rounded-b-[4px] overflow-hidden editorial-cotton-paper editorial-arch-shadow flex flex-col items-center justify-between"
              >
                {frontFaceContent}
              </span>

              <span
                aria-hidden={!isRevealed}
                className="absolute inset-0 w-full h-full editorial-flip-back rounded-t-full rounded-b-[4px] overflow-hidden bg-burgundy-hover editorial-arch-shadow block"
              >
                {backFaceContent}
              </span>
            </motion.span>
          </span>
        )}
      </motion.button>

      {/* Pie discreto con altura reservada (CLS = 0) */}
      <div className="mt-5 h-5 flex items-center justify-center">
        <AnimatePresence mode="wait">
          {isRevealed && (
            <motion.span
              key="flip-back-hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0.2 : 0.45,
                delay: prefersReducedMotion ? 0 : 0.25,
                ease: EDITORIAL_EASE,
              }}
              aria-hidden="true"
              className="font-sans text-[10px] sm:text-[11px] uppercase tracking-[0.24em] pl-[0.24em] text-cream/70 font-light"
            >
              Toca para voltear
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Región live silenciosa para lectores de pantalla */}
      <p className="sr-only" aria-live="polite">
        {isRevealed
          ? 'Fotografía editorial de Montse y Gerardo descubierta.'
          : 'Reverso de tarjeta con monograma M y G.'}
      </p>
    </div>
  );
};
