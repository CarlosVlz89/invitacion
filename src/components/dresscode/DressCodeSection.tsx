import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useGuest } from '../../context/GuestContext';
import { DressCodeProfile, EVENT_DETAILS } from '../../config/eventDetails';
import { getEditorialAsset } from '../../config/editorialAssets';
import { BlindEmbossMargins } from '../editorial/BlindEmbossMargins';
import {
  EditorialRomanNumeral,
  EditorialSurface,
} from '../editorial/EditorialSurface';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface DressCodeBlockProps {
  profile: DressCodeProfile;
  showEventHeading: boolean;
  testId: string;
  className?: string;
}

const DressCodeBlock: React.FC<DressCodeBlockProps> = ({
  profile,
  showEventHeading,
  testId,
  className = '',
}) => {
  const pinterestAriaLabel = showEventHeading
    ? profile.pinterestAriaLabel
    : (profile.genericPinterestAriaLabel ?? profile.pinterestAriaLabel);

  return (
    <article
      data-testid={testId}
      className={`w-full flex flex-col items-center text-center ${className}`}
    >
      {showEventHeading ? (
        <>
          <h3 className="font-display text-[1.875rem] sm:text-[2.25rem] text-espresso editorial-letterpress font-normal leading-tight text-balance">
            {profile.eventTitle}
          </h3>
          <p className="mt-2 text-xs sm:text-[0.8125rem] uppercase tracking-[0.22em] text-burgundy editorial-letterpress font-sans font-semibold">
            {profile.attireLabel}
          </p>
        </>
      ) : (
        <h3 className="font-display text-[1.875rem] sm:text-[2.25rem] text-burgundy editorial-letterpress font-normal leading-tight text-balance">
          {profile.attireLabel}
        </h3>
      )}

      {/* Guía concisa Mujeres / Caballeros */}
      <div className="mt-6 w-full max-w-md border-y border-burgundy/20 py-5 space-y-2.5 text-center">
        <p className="font-sans text-base sm:text-[1.0625rem] text-mocha tracking-normal leading-[1.7]">
          <strong className="font-semibold text-espresso">Mujeres:</strong>{' '}
          {profile.womenGuidance}
        </p>
        <p className="font-sans text-base sm:text-[1.0625rem] text-mocha tracking-normal leading-[1.7]">
          <strong className="font-semibold text-espresso">Caballeros:</strong>{' '}
          {profile.menGuidance}
        </p>
      </div>

      {/* Paleta sugerida abierta (círculos limpios con aro fino 1px, cero tarjetas) */}
      <div
        data-testid={`${testId}-palette`}
        className="mt-7 w-full max-w-md flex flex-col items-center"
      >
        <p className="text-xs sm:text-[0.8125rem] uppercase tracking-[0.18em] text-mocha editorial-letterpress font-sans font-medium">
          Paleta sugerida · {profile.paletteLabel}
        </p>

        <ul
          role="list"
          className="mt-4 w-full grid grid-cols-5 gap-1.5 sm:gap-2.5 items-start"
        >
          {profile.suggestedPalette.map((swatch) => (
            <li
              key={`${profile.id}-${swatch.name}`}
              className="flex flex-col items-center gap-2 min-w-0"
            >
              <span
                aria-hidden="true"
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full editorial-swatch-tactile ${swatch.swatchClass}`}
              />
              <span className="text-xs leading-snug tracking-[0.01em] text-mocha font-sans font-medium text-center">
                {swatch.name}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Nota editorial de colores reservados */}
      <p className="mt-7 max-w-md font-display italic text-lg sm:text-[1.25rem] text-mocha leading-[1.65] text-pretty">
        {profile.editorialNote}
      </p>

      {/* Enlace Editorial Subrayado 1px hacia Pinterest */}
      <div className="mt-6 flex justify-center">
        <a
          href={profile.pinterestUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={pinterestAriaLabel}
          className="inline-flex items-center justify-center min-h-[44px] border-b border-burgundy/65 pb-1 text-[0.9375rem] sm:text-base uppercase tracking-[0.14em] text-burgundy hover:border-espresso hover:text-espresso transition-colors font-sans font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-burgundy"
        >
          {profile.pinterestLabel}
        </a>
      </div>
    </article>
  );
};

export const DressCodeSection: React.FC = () => {
  const { guest } = useGuest();
  const prefersReducedMotion = useReducedMotion();
  const [sketchFailed, setSketchFailed] = useState(false);

  const sketchAsset = getEditorialAsset('dressCodeSketch');
  const sketchSrc = !sketchFailed ? sketchAsset.resolvedSrc : null;
  const { dressCode, adultsOnlyPolicy } = EVENT_DETAILS;
  const isTierA = guest.tier === 'A';

  return (
    <EditorialSurface
      as="section"
      variant="parchment"
      sideDecoration={<BlindEmbossMargins surface="parchment" />}
      id="vestimenta"
      className="w-full py-20 md:py-28 px-4 sm:px-6 scroll-mt-16"
      contentClassName="w-full max-w-4xl mx-auto"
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
        <EditorialRomanNumeral
          numeral="III"
          surface="parchment"
          className="mb-2"
        />
        <h2 className="font-script text-[3.25rem] sm:text-[3.75rem] md:text-[4.125rem] text-burgundy editorial-letterpress-on-light font-normal leading-[1.12] text-balance">
          {dressCode.title}
        </h2>
        <div
          aria-hidden="true"
          className="mt-5 w-px h-10 bg-burgundy/35 mx-auto"
        />

        {/* Ilustración editorial raster opcional: se omite limpiamente cuando no existe */}
        {sketchSrc && (
          <figure className="mt-10 w-[200px] sm:w-[228px] aspect-[4/5] border-y border-burgundy/25 py-2">
            <div className="w-full h-full overflow-hidden">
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

        {/* Tier A: 2 columnas abiertas separadas por filete 1px en borgoña | Tier B: columna centrada */}
        {isTierA ? (
          <div className="mt-12 w-full grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-burgundy/20">
            <DressCodeBlock
              profile={dressCode.tierACivil}
              showEventHeading
              testId="tier-a-civil-dresscode"
              className="pb-10 md:pb-0 md:pr-10"
            />
            <DressCodeBlock
              profile={dressCode.religiousFormal}
              showEventHeading
              testId="tier-a-religious-dresscode"
              className="pt-10 md:pt-0 md:pl-10"
            />
          </div>
        ) : (
          <div className="mt-12 w-full max-w-xl mx-auto flex flex-col items-center">
            <DressCodeBlock
              profile={dressCode.religiousFormal}
              showEventHeading={false}
              testId="formal-dresscode"
            />
          </div>
        )}

        {/* Divisor fino y Política Solo Adultos con filete vertical izquierdo 2px en borgoña */}
        <div
          aria-hidden="true"
          className="my-12 w-full max-w-xl h-px bg-burgundy/20 mx-auto"
        />

        <div
          data-testid="adults-only-policy"
          className="w-full max-w-xl mx-auto border-l-2 border-burgundy/55 pl-5 sm:pl-6 py-1 text-left"
        >
          <p className="text-xs sm:text-[0.8125rem] uppercase tracking-[0.22em] text-burgundy editorial-letterpress font-sans font-semibold">
            Nota Especial
          </p>
          <h3 className="mt-2 font-display text-[1.75rem] sm:text-[2.125rem] text-espresso editorial-letterpress font-normal leading-tight">
            {adultsOnlyPolicy.title}
          </h3>
          <p className="mt-3 font-sans text-base sm:text-[1.0625rem] text-mocha tracking-normal leading-[1.7] text-pretty">
            {adultsOnlyPolicy.description}
          </p>
        </div>
      </motion.div>
    </EditorialSurface>
  );
};
