import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useGuest } from '../../context/GuestContext';
import { EVENT_DETAILS, VenueMoment } from '../../config/eventDetails';
import { getEditorialAsset } from '../../config/editorialAssets';
import { BlindEmbossMargins } from '../editorial/BlindEmbossMargins';
import { EditorialSurface } from '../editorial/EditorialSurface';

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
    <p className="text-[11px] uppercase tracking-[0.26em] text-olive editorial-letterpress font-sans font-medium">
      {moment.tag}
    </p>
    <h4 className="mt-2 font-display text-xl sm:text-2xl text-espresso editorial-letterpress font-normal leading-snug">
      {moment.title}
    </h4>
    <p className="mt-2 font-sans text-xs sm:text-sm text-mocha tracking-wide tabular-nums">
      {moment.dateLabel} · {moment.timeLabel}
    </p>
  </div>
);

export const VenueSection: React.FC = () => {
  const { guest } = useGuest();
  const prefersReducedMotion = useReducedMotion();
  const [engravingFailed, setEngravingFailed] = useState(false);

  const engravingAsset = getEditorialAsset('venueEngraving');
  const engravingSrc = !engravingFailed ? engravingAsset.resolvedSrc : null;
  const { venue } = EVENT_DETAILS;

  return (
    <EditorialSurface
      as="section"
      variant="paper-ivory"
      sideDecoration={<BlindEmbossMargins />}
      id="ubicacion"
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
          Dónde y Cuándo
        </p>
        <h2 className="mt-3 font-script text-5xl md:text-6xl text-espresso editorial-engraving font-normal leading-tight">
          Ubicación
        </h2>
        <div
          aria-hidden="true"
          className="mt-5 w-px h-10 editorial-debossed-rule-y mx-auto"
        />

        {/* Grabado arquitectónico raster real: se omite limpiamente cuando el archivo no existe */}
        {engravingSrc && (
          <figure className="mt-10 w-full max-w-lg aspect-[4/3] border border-divider p-2.5 bg-card/90">
            <div className="w-full h-full border border-divider/70 overflow-hidden">
              <img
                src={engravingSrc}
                alt={engravingAsset.alt}
                width={engravingAsset.recommendedDimensions.width}
                height={engravingAsset.recommendedDimensions.height}
                loading="lazy"
                decoding="async"
                onError={() => setEngravingFailed(true)}
                className="w-full h-full object-cover object-center"
              />
            </div>
          </figure>
        )}

        {/* Recinto Único Consolidado: Jardín Alma */}
        <article
          data-testid="main-venue-card"
          className="mt-10 w-full border-y border-divider"
        >
          <div className="py-10 md:py-12 px-4 sm:px-8 flex flex-col items-center text-center">
            <p className="text-[11px] uppercase tracking-[0.28em] text-olive editorial-letterpress font-sans font-medium">
              {venue.cityState}
            </p>

            <h3 className="mt-3 font-display text-3xl sm:text-4xl text-espresso editorial-letterpress font-normal leading-tight">
              {venue.name}
            </h3>

            <div
              aria-hidden="true"
              className="my-5 w-10 h-px editorial-debossed-rule-x"
            />

            <address className="not-italic max-w-md font-sans text-xs sm:text-sm text-mocha tracking-wide leading-relaxed">
              {venue.address}
            </address>

            <div className="mt-7 flex justify-center">
              <a
                href={venue.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Ver en mapa: Jardín Alma en Google Maps"
                className="inline-flex items-center justify-center min-h-[44px] border-b border-espresso/45 pb-1 text-xs uppercase tracking-[0.22em] text-espresso hover:border-burgundy hover:text-burgundy transition-colors font-sans font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-burgundy"
              >
                Ver en mapa
              </a>
            </div>
          </div>

          {/* Momentos celebrados en el recinto (aislamiento estricto Tier A vs Tier B) */}
          {guest.tier === 'A' ? (
            <div className="w-full grid grid-cols-1 md:grid-cols-2 border-t border-divider divide-y md:divide-y-0 md:divide-x divide-divider">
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
            <div className="w-full border-t border-divider">
              <VenueMomentItem
                moment={venue.moments.saturdayWedding}
                testId="saturday-wedding-venue"
              />
            </div>
          )}
        </article>
      </motion.div>
    </EditorialSurface>
  );
};
