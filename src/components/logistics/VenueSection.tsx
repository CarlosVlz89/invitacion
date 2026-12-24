import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useGuest } from '../../context/GuestContext';
import { EVENT_DETAILS, VenueMoment } from '../../config/eventDetails';
import { getEditorialAsset } from '../../config/editorialAssets';
import { BlindEmbossMargins } from '../editorial/BlindEmbossMargins';
import {
  EditorialRomanNumeral,
  EditorialSurface,
} from '../editorial/EditorialSurface';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface VenueMomentItemProps {
  moment: VenueMoment;
  testId?: string;
}

const VenueMomentItem: React.FC<VenueMomentItemProps> = ({
  moment,
  testId,
}) => (
  <div
    data-testid={testId}
    className="py-6 sm:py-7 px-4 sm:px-8 flex flex-col items-center text-center"
  >
    <p className="text-xs sm:text-[0.8125rem] uppercase tracking-[0.22em] text-olive editorial-letterpress font-sans font-semibold">
      {moment.tag}
    </p>
    <h4 className="mt-2 font-display text-[1.5rem] sm:text-[1.75rem] text-espresso editorial-letterpress font-normal leading-snug">
      {moment.title}
    </h4>
    <p className="mt-2 font-sans text-[0.9375rem] sm:text-base text-mocha font-medium tracking-normal tabular-nums leading-relaxed">
      {moment.dateLabel} · {moment.timeLabel}
    </p>
  </div>
);

export const VenueSection: React.FC = () => {
  const { guest } = useGuest();
  const prefersReducedMotion = useReducedMotion();
  const [sketchFailed, setSketchFailed] = useState(false);

  const chapelSketchAsset = getEditorialAsset('venueChapelSketch');
  const chapelSketchSrc = !sketchFailed ? chapelSketchAsset.resolvedSrc : null;
  const { venue } = EVENT_DETAILS;

  return (
    <EditorialSurface
      as="section"
      variant="paper-ivory"
      sideDecoration={<BlindEmbossMargins />}
      id="ubicacion"
      className="w-full py-20 md:py-28 px-4 sm:px-6 scroll-mt-16"
      contentClassName="editorial-blend-passthrough w-full max-w-3xl mx-auto"
    >
      <div className="flex flex-col items-center text-center">
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.7,
            ease: EDITORIAL_EASE,
          }}
          className="relative z-10 flex flex-col items-center text-center"
        >
          <EditorialRomanNumeral numeral="I" surface="light" className="mb-2.5" />

          {/* Detalle botánico minimalista: rama de olivo monolinea en verde oliva */}
          <svg
            aria-hidden="true"
            viewBox="0 0 96 26"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-24 h-6 mb-2.5 text-olive-deep/45 select-none pointer-events-none"
          >
            <path d="M8 18 C 28 11, 68 11, 88 18" />
            <path d="M25 14 C 22 7, 29 5, 33 12" />
            <path d="M35 13 C 33 20, 40 22, 43 13" />
            <path d="M48 12 C 45 5, 51 5, 48 12" />
            <path d="M61 13 C 58 22, 65 20, 63 13" />
            <path d="M71 14 C 67 5, 74 7, 71 14" />
          </svg>

          <p className="text-xs sm:text-[0.8125rem] uppercase tracking-[0.22em] text-olive-deep editorial-letterpress font-sans font-semibold">
            Dónde y Cuándo
          </p>
          <h2 className="mt-3 font-script text-[3.25rem] sm:text-[3.75rem] md:text-[4.125rem] text-olive-deep editorial-letterpress-on-light font-normal leading-[1.12] text-balance">
            Ubicación
          </h2>
          <div
            aria-hidden="true"
            className="mt-5 w-px h-9 bg-olive-deep/35 mx-auto"
          />
        </motion.div>

        {/* Ilustración arquitectónica abierta fundida directamente sobre el papel algodón crema */}
        {chapelSketchSrc && (
          <motion.figure
            data-testid="venue-chapel-sketch"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.8,
              ease: EDITORIAL_EASE,
            }}
            className="mt-8 sm:mt-10 w-full max-w-[440px] sm:max-w-[540px] mx-auto editorial-venue-sketch"
          >
            <img
              src={chapelSketchSrc}
              alt={chapelSketchAsset.alt}
              width={chapelSketchAsset.recommendedDimensions.width}
              height={chapelSketchAsset.recommendedDimensions.height}
              loading="lazy"
              decoding="async"
              onError={() => setSketchFailed(true)}
              className="w-full h-auto block select-none"
            />
          </motion.figure>
        )}

        {/* Recinto Único Consolidado: Jardín Alma (composición abierta sin cajas) */}
        <motion.article
          data-testid="main-venue-card"
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.75,
            ease: EDITORIAL_EASE,
          }}
          className="relative z-10 mt-8 sm:mt-10 w-full border-y border-olive-deep/20"
        >
          <div className="py-10 md:py-12 px-4 sm:px-8 flex flex-col items-center text-center">
            <p className="text-xs sm:text-[0.8125rem] uppercase tracking-[0.22em] text-olive editorial-letterpress font-sans font-semibold">
              {venue.cityState}
            </p>

            <h3 className="mt-3 font-display text-[2.125rem] sm:text-[2.625rem] text-espresso editorial-letterpress font-normal leading-tight">
              {venue.name}
            </h3>

            <div
              aria-hidden="true"
              className="my-5 w-px h-8 bg-olive-deep/35"
            />

            <address className="not-italic max-w-md font-sans text-base sm:text-[1.0625rem] text-mocha tracking-normal leading-[1.7] text-pretty">
              {venue.address}
            </address>

            <div className="mt-7 flex justify-center">
              <a
                href={venue.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Abrir ubicación en Google Maps: Jardín Alma (se abre en una pestaña nueva)"
                className="group editorial-action-link text-olive-deep hover:text-[#2A3022] focus-visible:outline-olive-deep"
              >
                <span className="editorial-action-link-text border-olive-deep/45 group-hover:border-olive-deep">
                  Abrir ubicación en Google Maps
                </span>
              </a>
            </div>
          </div>

          {/* Momentos celebrados en el recinto (aislamiento estricto Tier A vs Tier B) */}
          {guest.tier === 'A' ? (
            <div className="w-full grid grid-cols-1 md:grid-cols-2 border-t border-olive-deep/20 divide-y md:divide-y-0 md:divide-x divide-olive-deep/20">
              <VenueMomentItem
                moment={venue.moments.tierACivil}
                testId="tier-a-civil-venue"
              />
              <VenueMomentItem
                moment={venue.moments.saturdayWedding}
                testId="saturday-wedding-venue"
              />
            </div>
          ) : (
            <div className="w-full border-t border-olive-deep/20">
              <VenueMomentItem
                moment={venue.moments.saturdayWedding}
                testId="saturday-wedding-venue"
              />
            </div>
          )}
        </motion.article>
      </div>
    </EditorialSurface>
  );
};
