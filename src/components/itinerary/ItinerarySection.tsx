import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useGuest } from '../../context/GuestContext';
import { EVENT_DETAILS, ItineraryMilestone } from '../../config/eventDetails';
import { getEditorialAsset } from '../../config/editorialAssets';
import { BlindEmbossMargins } from '../editorial/BlindEmbossMargins';
import {
  EditorialRomanNumeral,
  EditorialSurface,
} from '../editorial/EditorialSurface';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface TimelineBlockProps {
  heading: string;
  dateLabel: string;
  items: readonly ItineraryMilestone[];
  testId?: string;
}

const TimelineBlock: React.FC<TimelineBlockProps> = ({
  heading,
  dateLabel,
  items,
  testId,
}) => (
  <div data-testid={testId} className="w-full max-w-xl mx-auto">
    <div className="text-center mb-12">
      <p className="text-xs sm:text-[0.8125rem] uppercase tracking-[0.22em] text-burgundy editorial-letterpress font-sans font-semibold">
        {dateLabel}
      </p>
      <h3 className="mt-2 font-display text-[1.75rem] sm:text-[2.125rem] text-espresso editorial-letterpress font-normal tracking-wide leading-snug">
        {heading}
      </h3>
      <div
        aria-hidden="true"
        className="mt-4 w-28 sm:w-36 h-px bg-burgundy/25 mx-auto"
      />
    </div>

    {/* Eje vertical cronológico asimétrico en borgoña profundo */}
    <ol className="space-y-9 sm:space-y-11 text-left">
      {items.map((item) => (
        <li
          key={item.id}
          className="grid grid-cols-[3rem_1rem_1fr] sm:grid-cols-[3.25rem_1.25rem_1fr] items-stretch gap-3 sm:gap-5"
        >
          {/* Hora vertical tabular-nums en borgoña profundo */}
          <div className="flex items-center justify-center py-1">
            {/[ap]\.\s*m\./i.test(item.time) ? (
              <span className="editorial-vertical-time tabular-nums text-[0.9375rem] sm:text-base tracking-[0.08em] text-burgundy font-sans font-medium whitespace-nowrap">
                {item.time}
              </span>
            ) : (
              <span className="editorial-vertical-time tabular-nums text-[0.9375rem] sm:text-base uppercase tracking-[0.12em] text-burgundy font-sans font-medium whitespace-nowrap">
                {item.time} hrs
              </span>
            )}
          </div>

          {/* Línea divisoria vertical 1px + marcador romboidal en borgoña profundo */}
          <div
            aria-hidden="true"
            className="relative flex items-center justify-center self-stretch"
          >
            <span className="w-px h-full bg-burgundy/30" />
            <span className="absolute w-1.5 h-1.5 rotate-45 bg-burgundy" />
          </div>

          {/* Momento en Pinyon Script y descripción limpia */}
          <div className="py-0.5 flex flex-col justify-center">
            <h4 className="font-script text-[2.25rem] sm:text-[2.625rem] text-espresso editorial-engraving font-normal leading-[1.18]">
              {item.title}
            </h4>
            <p className="mt-2 font-sans text-base sm:text-[1.0625rem] text-mocha tracking-normal leading-[1.7] text-pretty">
              {item.description}
            </p>
            {item.locationHint && (
              <p className="mt-2.5 text-sm sm:text-[0.9375rem] uppercase tracking-[0.14em] text-burgundy font-sans font-semibold">
                {item.locationHint}
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  </div>
);

export const ItinerarySection: React.FC = () => {
  const { guest } = useGuest();
  const prefersReducedMotion = useReducedMotion();
  const [curtainsFailed, setCurtainsFailed] = useState(false);

  const curtainsAsset = getEditorialAsset('itineraryCurtains');
  const curtainsSrc = !curtainsFailed ? curtainsAsset.resolvedSrc : null;

  return (
    <EditorialSurface
      as="section"
      variant="paper-ivory"
      sideDecoration={<BlindEmbossMargins />}
      id="itinerario"
      className="w-full py-20 md:py-28 px-4 sm:px-6 scroll-mt-16"
      contentClassName="w-full max-w-3xl mx-auto"
    >
      {curtainsSrc && (
        <img
          src={curtainsSrc}
          alt=""
          aria-hidden="true"
          width={curtainsAsset.recommendedDimensions.width}
          height={curtainsAsset.recommendedDimensions.height}
          loading="lazy"
          decoding="async"
          onError={() => setCurtainsFailed(true)}
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center opacity-20"
        />
      )}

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
        <EditorialRomanNumeral numeral="II" surface="light" className="mb-3" />
        <p className="text-xs sm:text-[0.8125rem] uppercase tracking-[0.22em] text-burgundy editorial-letterpress font-sans font-semibold">
          Programa de Celebración
        </p>
        <h2 className="mt-3 font-script text-[3.25rem] sm:text-[3.75rem] md:text-[4.125rem] text-burgundy editorial-letterpress-on-light font-normal leading-[1.12] text-balance">
          Itinerario
        </h2>
        <div aria-hidden="true" className="mt-5 w-px h-10 bg-burgundy/40 mx-auto" />

        <div className="mt-12 w-full">
          {/* Bloque exclusivo Tier A: Viernes 16 de Julio */}
          {guest.tier === 'A' && (
            <>
              <TimelineBlock
                heading={EVENT_DETAILS.itinerary.friday.heading}
                dateLabel={EVENT_DETAILS.itinerary.friday.dateLabel}
                items={EVENT_DETAILS.itinerary.friday.items}
                testId="tier-a-friday-itinerary"
              />

              {/* Separador editorial presente únicamente cuando existen ambos días (Tier A) */}
              <div
                aria-hidden="true"
                className="my-14 w-px h-12 bg-burgundy/30 mx-auto"
              />
            </>
          )}

          {/* Bloque Universal: Sábado 17 de Julio */}
          <TimelineBlock
            heading={EVENT_DETAILS.itinerary.saturday.heading}
            dateLabel={EVENT_DETAILS.itinerary.saturday.dateLabel}
            items={EVENT_DETAILS.itinerary.saturday.items}
            testId="saturday-itinerary"
          />
        </div>
      </motion.div>
    </EditorialSurface>
  );
};
