import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useGuest } from '../../context/GuestContext';
import { DressCodeProfile, EVENT_DETAILS } from '../../config/eventDetails';
import { getEditorialAsset } from '../../config/editorialAssets';
import { BlindEmbossMargins } from '../editorial/BlindEmbossMargins';
import { EditorialSurface } from '../editorial/EditorialSurface';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface DressCodeBlockProps {
  profile: DressCodeProfile;
  testId: string;
}

const DressCodeBlock: React.FC<DressCodeBlockProps> = ({ profile, testId }) => (
  <article
    data-testid={testId}
    className="w-full flex flex-col items-center text-center"
  >
    <p className="text-[11px] uppercase tracking-[0.28em] text-olive editorial-letterpress font-sans font-medium">
      Etiqueta {profile.attireLabel}
    </p>
    <h3 className="mt-2 font-display text-2xl sm:text-3xl text-espresso editorial-letterpress font-normal leading-tight">
      {profile.eventTitle} · {profile.attireLabel}
    </h3>

    {/* Guía concisa Mujeres / Caballeros */}
    <div className="mt-7 w-full max-w-md grid grid-cols-2 divide-x divide-divider border-y border-divider py-5">
      <div className="px-3 sm:px-6 flex flex-col items-center">
        <h4 className="text-[11px] uppercase tracking-[0.24em] text-espresso editorial-letterpress font-sans font-medium">
          Mujeres
        </h4>
        <p className="mt-1.5 font-sans text-xs sm:text-sm text-mocha tracking-wide leading-relaxed">
          {profile.womenGuidance}
        </p>
      </div>

      <div className="px-3 sm:px-6 flex flex-col items-center">
        <h4 className="text-[11px] uppercase tracking-[0.24em] text-espresso editorial-letterpress font-sans font-medium">
          Caballeros
        </h4>
        <p className="mt-1.5 font-sans text-xs sm:text-sm text-mocha tracking-wide leading-relaxed">
          {profile.menGuidance}
        </p>
      </div>
    </div>

    {/* Tira Horizontal de Muestras de Tela / Color */}
    <div className="mt-9 w-full max-w-xl flex flex-col items-center">
      <p className="text-[11px] uppercase tracking-[0.24em] text-mocha editorial-letterpress font-sans font-medium mb-5">
        Paleta · {profile.paletteLabel}
      </p>

      <ul className="w-full grid grid-cols-5 gap-2 sm:gap-3">
        {profile.suggestedPalette.map((swatch) => (
          <li
            key={`${profile.id}-${swatch.name}`}
            className="flex flex-col items-center gap-2.5 min-w-0"
          >
            <span
              aria-hidden="true"
              className={`w-full h-24 sm:h-32 border border-divider/80 editorial-swatch-silk shadow-sm ${swatch.swatchClass}`}
            />
            <span className="text-[9px] sm:text-[10px] leading-tight tracking-[0.08em] sm:tracking-[0.14em] uppercase text-mocha font-sans text-center break-words">
              {swatch.name}
            </span>
          </li>
        ))}
      </ul>
    </div>

    {/* Enlace Editorial Subrayado 1px hacia Pinterest */}
    <div className="mt-7 flex justify-center">
      <a
        href={profile.pinterestUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={profile.pinterestAriaLabel}
        className="inline-flex items-center justify-center min-h-[44px] border-b border-espresso/45 pb-1 text-xs uppercase tracking-[0.22em] text-espresso hover:border-burgundy hover:text-burgundy transition-colors font-sans font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-burgundy"
      >
        {profile.pinterestLabel}
      </a>
    </div>
  </article>
);

export const DressCodeSection: React.FC = () => {
  const { guest } = useGuest();
  const prefersReducedMotion = useReducedMotion();
  const [sketchFailed, setSketchFailed] = useState(false);

  const sketchAsset = getEditorialAsset('dressCodeSketch');
  const sketchSrc = !sketchFailed ? sketchAsset.resolvedSrc : null;
  const { dressCode, adultsOnlyPolicy } = EVENT_DETAILS;

  return (
    <EditorialSurface
      as="section"
      variant="paper-ivory"
      sideDecoration={<BlindEmbossMargins />}
      id="vestimenta"
      className="w-full py-20 md:py-28 px-4 sm:px-6 scroll-mt-16"
      contentClassName="w-full max-w-3xl mx-auto"
    >
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{
          duration: prefersReducedMotion ? 0 : 0.7,
          ease: EDITORIAL_EASE,
        }}
        className="flex flex-col items-center text-center"
      >
        <p className="text-xs uppercase tracking-[0.24em] text-mocha editorial-letterpress font-sans font-medium">
          Guía de Estilo
        </p>
        <h2 className="mt-3 font-script text-5xl md:text-6xl text-espresso editorial-engraving font-normal leading-tight">
          {dressCode.title}
        </h2>
        <div
          aria-hidden="true"
          className="mt-5 w-px h-10 editorial-debossed-rule-y mx-auto"
        />

        {/* Ilustración editorial raster opcional: se omite limpiamente cuando no existe */}
        {sketchSrc && (
          <figure className="mt-10 w-[200px] sm:w-[228px] aspect-[4/5] border border-divider p-2 bg-card/90">
            <div className="w-full h-full border border-divider/70 overflow-hidden">
              <img
                src={sketchSrc}
                alt={sketchAsset.alt}
                width={sketchAsset.recommendedDimensions.width}
                height={sketchAsset.recommendedDimensions.height}
                loading="lazy"
                decoding="async"
                onError={() => setSketchFailed(true)}
                className="w-full h-full object-cover object-center"
              />
            </div>
          </figure>
        )}

        <div className="mt-12 w-full flex flex-col items-center">
          {/* Bloque exclusivo Tier A: Boda Civil · Cocktail */}
          {guest.tier === 'A' && (
            <>
              <DressCodeBlock
                profile={dressCode.tierACivil}
                testId="tier-a-civil-dresscode"
              />
              <div
                aria-hidden="true"
                className="my-12 w-full max-w-lg h-px editorial-debossed-rule-x mx-auto"
              />
            </>
          )}

          {/* Bloque Universal: Boda Religiosa · Formal */}
          <DressCodeBlock
            profile={dressCode.religiousFormal}
            testId="religious-formal-dresscode"
          />
        </div>

        <p className="mt-10 max-w-md font-display italic text-sm sm:text-base text-mocha leading-relaxed">
          {dressCode.reservedColorNote}
        </p>

        {/* Filete divisor y Política Solo Adultos */}
        <div
          aria-hidden="true"
          className="my-12 w-full max-w-lg h-px editorial-debossed-rule-x mx-auto"
        />

        <div
          data-testid="adults-only-policy"
          className="max-w-lg flex flex-col items-center text-center"
        >
          <p className="text-[11px] uppercase tracking-[0.28em] text-olive editorial-letterpress font-sans font-medium">
            Nota Especial
          </p>
          <h3 className="mt-2 font-display text-2xl sm:text-[1.75rem] text-espresso editorial-letterpress font-normal leading-tight">
            {adultsOnlyPolicy.title}
          </h3>
          <p className="mt-3 font-sans text-xs sm:text-sm text-mocha tracking-wide leading-relaxed">
            {adultsOnlyPolicy.description}
          </p>
        </div>
      </motion.div>
    </EditorialSurface>
  );
};
