import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useGuest } from '../../context/GuestContext';
import { EVENT_DETAILS, HotelRecommendation } from '../../config/eventDetails';
import { getEditorialAsset } from '../../config/editorialAssets';
import { EditorialSurface } from '../editorial/EditorialSurface';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface HotelEditorialCardProps {
  hotel: HotelRecommendation;
  testId: string;
}

const HotelEditorialCard: React.FC<HotelEditorialCardProps> = ({
  hotel,
  testId,
}) => (
  <article
    data-testid={testId}
    className="mt-10 w-full border-y border-divider py-10 sm:py-12 px-4 sm:px-8 flex flex-col items-center text-center"
  >
    <p className="text-[11px] uppercase tracking-[0.28em] text-olive editorial-letterpress font-sans font-medium">
      {hotel.badgeLabel}
    </p>

    <h3 className="mt-3 font-display text-2xl sm:text-3xl text-espresso editorial-letterpress font-normal leading-tight">
      {hotel.name}
    </h3>

    <p className="mt-2 font-sans text-xs sm:text-sm text-mocha tracking-wide">
      {hotel.cityState}
    </p>

    <div
      aria-hidden="true"
      className="my-5 w-10 h-px editorial-debossed-rule-x"
    />

    <p className="max-w-md font-display italic text-sm sm:text-base text-mocha leading-relaxed">
      {hotel.detailsNote}
    </p>
  </article>
);

export const LodgingSection: React.FC = () => {
  const { guest } = useGuest();
  const prefersReducedMotion = useReducedMotion();
  const [stampFailed, setStampFailed] = useState(false);

  const stampAsset = getEditorialAsset('logisticsStamp');
  const stampSrc = !stampFailed ? stampAsset.resolvedSrc : null;

  return (
    <EditorialSurface
      as="section"
      variant="paper-ivory"
      id="hospedaje"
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
        {stampSrc && (
          <div
            className="mb-5 w-20 h-20 sm:w-24 sm:h-24 aspect-square flex items-center justify-center"
            aria-hidden="true"
          >
            <img
              src={stampSrc}
              alt=""
              width={stampAsset.recommendedDimensions.width}
              height={stampAsset.recommendedDimensions.height}
              loading="lazy"
              decoding="async"
              onError={() => setStampFailed(true)}
              className="w-full h-full object-contain"
            />
          </div>
        )}

        <p className="text-xs uppercase tracking-[0.24em] text-mocha editorial-letterpress font-sans font-medium">
          Logística y Estancia
        </p>
        <h2 className="mt-3 font-script text-5xl md:text-6xl text-espresso editorial-engraving font-normal leading-tight">
          Hospedaje
        </h2>
        <div
          aria-hidden="true"
          className="mt-5 w-px h-10 editorial-debossed-rule-y mx-auto"
        />

        {/* Aislamiento Estricto Tier A (Hotel Sede) vs Tier B (Hotel con Convenio) */}
        {guest.tier === 'A' ? (
          <HotelEditorialCard
            hotel={EVENT_DETAILS.lodging.tierAHostHotel}
            testId="tier-a-host-hotel"
          />
        ) : (
          <HotelEditorialCard
            hotel={EVENT_DETAILS.lodging.tierBPartnerHotel}
            testId="tier-b-partner-hotels"
          />
        )}
      </motion.div>
    </EditorialSurface>
  );
};
