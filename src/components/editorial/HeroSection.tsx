import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useGuest } from '../../context/GuestContext';
import { getEditorialAsset } from '../../config/editorialAssets';
import { EVENT_DETAILS } from '../../config/eventDetails';
import waxSealImg from '../../assets/images/wax-seal-burgundy.webp';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const HeroSection: React.FC = () => {
  const { guest, isIdentifiedGuest } = useGuest();
  const prefersReducedMotion = useReducedMotion();
  const [photoFailed, setPhotoFailed] = useState(false);

  const heroPhotoAsset = getEditorialAsset('heroCoupleBw');
  const heroPhotoSrc = !photoFailed ? heroPhotoAsset.resolvedSrc : null;

  // Blindaje estricto de textos por Tier (Zero Information Leak)
  const dateEyebrow =
    guest.tier === 'A' ? 'Fin de semana de celebración' : 'Nuestra boda';
  const dateDisplay =
    guest.tier === 'A' ? '16 y 17 de julio de 2027' : '17 de julio de 2027';

  const guestRecipientName = isIdentifiedGuest
    ? guest.nombreMostrar
    : 'Nuestros queridos invitados';

  return (
    <section
      id="portada"
      aria-labelledby="hero-couple-names"
      className="relative w-full min-h-[100dvh] md:grid md:grid-cols-2 bg-cream text-espresso overflow-hidden"
    >
      {/* Panel Fotográfico B&N: Full-bleed en móvil, lámina editorial íntegra a la izquierda en Desktop */}
      <div className="absolute inset-0 md:relative md:inset-auto md:min-h-[100dvh] bg-burgundy overflow-hidden">
        {heroPhotoSrc ? (
          <img
            src={heroPhotoSrc}
            alt={heroPhotoAsset.alt}
            width={heroPhotoAsset.recommendedDimensions.width}
            height={heroPhotoAsset.recommendedDimensions.height}
            loading="eager"
            decoding="sync"
            onError={() => setPhotoFailed(true)}
            className="w-full h-full object-cover object-top select-none"
          />
        ) : (
          <div
            aria-hidden="true"
            className="w-full h-full bg-burgundy editorial-relief-dark-pattern"
          />
        )}

        {/* Velos degradados suaves únicamente en bordes superior/inferior en móvil para contraste WCAG AA (>= 7:1) */}
        <div
          aria-hidden="true"
          className="pointer-events-none md:hidden absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-[#1A1311]/90 via-[#1A1311]/72 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none md:hidden absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-[#1A1311]/90 via-[#1A1311]/70 to-transparent"
        />
      </div>

      {/* Panel Tipográfico Editorial: Superpuesto en móvil (text-cream), lámina Warm Cream en Desktop */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: prefersReducedMotion ? 0 : 0.75,
          ease: EDITORIAL_EASE,
        }}
        className="relative z-10 min-h-[100dvh] md:bg-cream md:editorial-cotton-paper md:border-l md:border-divider flex flex-col items-center justify-between md:justify-center px-6 pt-[5.5rem] pb-[4.5rem] md:px-12 lg:px-16 md:pt-14 md:pb-8 text-center"
      >
        {/* 1. Sello Desktop y Frase de Apertura */}
        <div className="flex flex-col items-center mt-1 mb-7 md:mt-0 md:mb-6">
          <div className="hidden md:flex mb-5">
            <img
              src={waxSealImg}
              alt=""
              aria-hidden="true"
              width={337}
              height={337}
              decoding="async"
              data-testid="hero-wax-seal"
              className="w-[82px] h-[82px] sm:w-[96px] sm:h-[96px] object-contain select-none pointer-events-none editorial-wax-seal-on-paper"
            />
          </div>
          <p
            data-testid="hero-welcome-quote"
            className="font-display italic text-[1.25rem] sm:text-[1.375rem] lg:text-[1.4375rem] text-cream md:text-mocha tracking-normal leading-relaxed max-w-[26rem] md:max-w-[29rem] text-pretty drop-shadow-[0_2px_10px_rgba(20,14,12,0.75)] md:drop-shadow-none"
          >
            {EVENT_DETAILS.protocol.welcomeQuote}
          </p>
          <span
            aria-hidden="true"
            className="hidden md:block mt-4 w-px h-6 editorial-debossed-rule-y"
          />
        </div>

        {/* 2. Nombres, 3. Fecha Blindada por Tier y 4. Dedicatoria Personalizada */}
        <div className="w-full max-w-md flex flex-col items-center">
          <h1
            id="hero-couple-names"
            aria-label="Montserrat y Gerardo"
            className="font-script text-[3.5rem] leading-[1.06] sm:text-[4.25rem] lg:text-[4.75rem] xl:text-[5.25rem] text-cream md:text-espresso font-normal tracking-normal drop-shadow-[0_2px_10px_rgba(20,14,12,0.45)] md:drop-shadow-none md:editorial-engraving"
          >
            <span className="block">Montserrat</span>{' '}
            <span
              aria-hidden="true"
              className="block font-serif italic font-normal text-cream/95 md:text-burgundy text-[2.125rem] sm:text-[2.5rem] lg:text-[2.875rem] leading-[0.95] my-1"
            >
              &amp;
            </span>{' '}
            <span className="block">Gerardo</span>
          </h1>

          {/* Bloque de Fecha Blindado Estrictamente por Tier */}
          <div
            data-testid="hero-tier-date"
            className="mt-5 md:mt-5 w-full max-w-sm border-y border-cream/40 md:border-divider py-3.5 px-2"
          >
            <p className="text-xs sm:text-[0.8125rem] uppercase tracking-[0.2em] text-cream/95 md:text-olive md:editorial-letterpress font-sans font-semibold leading-snug">
              {dateEyebrow}
            </p>
            <p className="mt-1.5 font-display text-xl sm:text-[1.375rem] text-cream md:text-espresso md:editorial-letterpress tracking-[0.04em] font-medium leading-snug text-balance">
              {dateDisplay}
            </p>
          </div>

          {/* Dedicatoria Personalizada al Invitado (sin conteo de pases en portada) */}
          <div
            data-testid="hero-guest-dedication"
            className="mt-5 md:mt-5 max-w-md space-y-1"
          >
            <p className="font-sans text-[0.9375rem] sm:text-base text-cream/95 md:text-mocha tracking-normal leading-[1.6]">
              Con especial cariño para:
            </p>
            <p className="font-display text-[1.45rem] sm:text-[1.65rem] text-cream md:text-espresso md:editorial-letterpress font-medium leading-snug text-balance">
              {guestRecipientName}
            </p>
          </div>

          {/* Invitación Sutil al Scroll */}
          <a
            href={
              isIdentifiedGuest && guest.notaPersonal?.trim()
                ? '#dedicatoria'
                : '#bendicion'
            }
            className="mt-7 md:mt-6 group inline-flex flex-col items-center justify-center min-h-[44px] gap-2 text-cream/95 md:text-mocha hover:text-cream md:hover:text-burgundy transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cream md:focus-visible:outline-burgundy rounded-sm"
          >
            <span className="text-xs sm:text-[0.8125rem] uppercase tracking-[0.24em] font-sans font-medium">
              Deslizar
            </span>
            <span
              aria-hidden="true"
              className="w-px h-7 md:h-6 bg-gradient-to-b from-cream/90 md:from-mocha/80 to-transparent group-hover:from-cream md:group-hover:from-burgundy transition-colors"
            />
          </a>
        </div>
      </motion.div>
    </section>
  );
};
