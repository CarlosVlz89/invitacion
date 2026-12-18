import React, { useEffect, useId, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useGuest } from '../../context/GuestContext';
import {
  EVENT_DETAILS,
  HostHotelRecommendation,
  PartnerHotelRecommendation,
} from '../../config/eventDetails';
import { getEditorialAsset } from '../../config/editorialAssets';
import { copyToClipboard } from '../../utils/clipboard';
import { useToast } from '../common/ToastProvider';
import { EditorialSurface } from '../editorial/EditorialSurface';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface HostHotelCardProps {
  hotel: HostHotelRecommendation;
}

const HostHotelCard: React.FC<HostHotelCardProps> = ({ hotel }) => (
  <article
    data-testid="tier-a-host-hotel"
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

    <div className="mt-7 flex justify-center">
      <a
        href={hotel.whatsappBookingUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="tier-a-hotel-whatsapp-link"
        aria-label={`${hotel.whatsappBookingLabel} en ${hotel.name}`}
        className="inline-flex items-center justify-center min-h-[44px] border-b border-espresso/45 pb-1 text-xs uppercase tracking-[0.22em] text-espresso hover:border-burgundy hover:text-burgundy transition-colors font-sans font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-burgundy"
      >
        {hotel.whatsappBookingLabel}
      </a>
    </div>
  </article>
);

interface PartnerHotelCardProps {
  hotel: PartnerHotelRecommendation;
}

const PartnerHotelCard: React.FC<PartnerHotelCardProps> = ({ hotel }) => {
  const { showToast } = useToast();
  const groupCodeId = useId();
  const [copied, setCopied] = useState(false);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');
  const copyTimerRef = useRef<number | null>(null);
  const lastAnnouncementRef = useRef('');

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const announceStatus = (baseMessage: string) => {
    const nextMessage =
      baseMessage === lastAnnouncementRef.current
        ? `${baseMessage}\u00A0`
        : baseMessage;
    lastAnnouncementRef.current = nextMessage;
    setLiveAnnouncement(nextMessage);
  };

  const handleCopyCode = async () => {
    const ok = await copyToClipboard(hotel.groupCode);

    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }

    if (ok) {
      setCopied(true);
      const message = `Código ${hotel.groupCode} copiado al portapapeles`;
      showToast(message, 'olive');
      announceStatus(message);
    } else {
      setCopied(false);
      const message =
        'No fue posible copiar el código. Por favor selecciónalo manualmente.';
      showToast(message, 'burgundy');
      announceStatus(message);
    }

    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
      setLiveAnnouncement('');
      copyTimerRef.current = null;
    }, 2600);
  };

  return (
    <article
      data-testid="tier-b-partner-hotels"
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

      {/* Bloque Editorial Sobrio del Código de Convenio */}
      <div className="mt-8 w-full max-w-md border-y border-divider/80 py-6 flex flex-col items-center">
        <p className="text-[10px] uppercase tracking-[0.26em] text-mocha font-sans">
          Código de Convenio
        </p>
        <p
          id={groupCodeId}
          data-testid="partner-hotel-group-code"
          className="mt-2 font-display text-3xl sm:text-[2rem] tracking-[0.22em] text-espresso editorial-letterpress font-medium tabular-nums select-all"
        >
          {hotel.groupCode}
        </p>
        <button
          type="button"
          data-testid="copy-hotel-code-button"
          aria-describedby={groupCodeId}
          onClick={handleCopyCode}
          className={`mt-2 inline-flex items-center justify-center min-h-[44px] border-b pb-0.5 text-[11px] uppercase tracking-[0.2em] transition-colors font-sans font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 ${
            copied
              ? 'border-olive text-olive focus-visible:outline-olive'
              : 'border-burgundy/65 text-burgundy hover:border-espresso hover:text-espresso focus-visible:outline-burgundy'
          }`}
        >
          {copied ? 'Código copiado' : 'Copiar código'}
        </button>
        <span role="status" aria-live="polite" className="sr-only">
          {liveAnnouncement}
        </span>
      </div>

      {/* Beneficios Exclusivos del Convenio */}
      <div className="mt-8 w-full max-w-md flex flex-col items-center">
        <h4 className="text-[11px] uppercase tracking-[0.26em] text-olive editorial-letterpress font-sans font-medium">
          Beneficios del Convenio
        </h4>
        <ul
          role="list"
          data-testid="partner-hotel-benefits"
          className="mt-4 w-full divide-y divide-divider/60 border-y border-divider/60"
        >
          {hotel.benefits.map((benefit) => (
            <li
              key={benefit}
              className="py-3 font-sans text-xs sm:text-sm text-espresso tracking-wide leading-relaxed"
            >
              {benefit}
            </li>
          ))}
        </ul>
      </div>

      {/* Canales de Reservación: Teléfonos y Sitio Web */}
      <div className="mt-8 w-full max-w-md flex flex-col items-center">
        <p className="text-[10px] uppercase tracking-[0.26em] text-mocha font-sans">
          Reservaciones por Teléfono
        </p>

        <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
          {hotel.reservationPhones.map((phone, index) => (
            <React.Fragment key={phone.href}>
              {index > 0 && (
                <span aria-hidden="true" className="text-divider">
                  ·
                </span>
              )}
              <a
                href={phone.href}
                aria-label={`Llamar al ${phone.display} para reservaciones en ${hotel.name}`}
                className="inline-flex items-center justify-center min-h-[44px] border-b border-espresso/45 pb-0.5 font-sans text-xs sm:text-sm tracking-[0.12em] text-espresso hover:border-burgundy hover:text-burgundy transition-colors tabular-nums font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-burgundy"
              >
                {phone.display}
              </a>
            </React.Fragment>
          ))}
        </div>

        <div className="mt-5 flex justify-center">
          <a
            href={hotel.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="partner-hotel-website-link"
            className="inline-flex items-center justify-center min-h-[44px] border-b border-espresso/45 pb-1 font-sans text-xs sm:text-sm tracking-[0.08em] text-espresso hover:border-burgundy hover:text-burgundy transition-colors font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-burgundy"
          >
            Reservar en {hotel.websiteLabel}
          </a>
        </div>
      </div>
    </article>
  );
};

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
        {guest?.tier === 'A' ? (
          <HostHotelCard hotel={EVENT_DETAILS.lodging.tierAHostHotel} />
        ) : (
          <PartnerHotelCard hotel={EVENT_DETAILS.lodging.tierBPartnerHotel} />
        )}
      </motion.div>
    </EditorialSurface>
  );
};
