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
import {
  EditorialRomanNumeral,
  EditorialSurface,
} from '../editorial/EditorialSurface';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface HostHotelCardProps {
  hotel: HostHotelRecommendation;
}

const HostHotelCard: React.FC<HostHotelCardProps> = ({ hotel }) => (
  <article
    data-testid="tier-a-host-hotel"
    className="mt-10 w-full border-y border-antique-gold/30 py-10 sm:py-12 px-4 sm:px-8 flex flex-col items-center text-center"
  >
    <p className="text-xs sm:text-[0.8125rem] uppercase tracking-[0.22em] text-antique-gold font-sans font-semibold">
      {hotel.badgeLabel}
    </p>

    <h3 className="mt-3 font-display text-[1.875rem] sm:text-[2.25rem] text-cream font-normal leading-tight">
      {hotel.name}
    </h3>

    <p className="mt-2 font-sans text-base sm:text-[1.0625rem] text-cream/90 tracking-normal">
      {hotel.cityState}
    </p>

    <div
      aria-hidden="true"
      className="my-5 w-12 h-px bg-antique-gold/45"
    />

    <p className="max-w-md font-display italic text-lg sm:text-[1.25rem] text-cream/90 leading-[1.65] text-pretty">
      {hotel.detailsNote}
    </p>

    <div className="mt-7 flex justify-center">
      <a
        href={hotel.whatsappBookingUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="tier-a-hotel-whatsapp-link"
        aria-label={`${hotel.whatsappBookingLabel} (se abre en una pestaña nueva)`}
        className="group editorial-action-link text-antique-gold hover:text-cream focus-visible:outline-antique-gold"
      >
        <span className="editorial-action-link-text border-antique-gold/55 group-hover:border-cream">
          {hotel.whatsappBookingLabel}
        </span>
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
      className="mt-10 w-full border-t border-antique-gold/30 pt-10 sm:pt-12 px-2 sm:px-8 flex flex-col items-center text-center"
    >
      <p className="text-xs sm:text-[0.8125rem] uppercase tracking-[0.22em] text-antique-gold font-sans font-semibold">
        {hotel.badgeLabel}
      </p>

      <h3 className="mt-3 font-display text-[1.875rem] sm:text-[2.25rem] text-cream font-normal leading-tight">
        {hotel.name}
      </h3>

      <p className="mt-2 font-sans text-base sm:text-[1.0625rem] text-cream/90 tracking-normal">
        {hotel.cityState}
      </p>

      <div
        aria-hidden="true"
        className="my-5 w-12 h-px bg-antique-gold/45"
      />

      <p className="max-w-md font-display italic text-lg sm:text-[1.25rem] text-cream/90 leading-[1.65] text-pretty">
        {hotel.detailsNote}
      </p>

      {/* Pieza Editorial Protagonista del Código de Convenio entre filetes oro viejo (sin caja) */}
      <div className="mt-9 w-full max-w-md border-y border-antique-gold/45 py-7 flex flex-col items-center">
        <p className="text-xs sm:text-[0.8125rem] uppercase tracking-[0.22em] text-antique-gold font-sans font-semibold">
          Código de Convenio
        </p>
        <p
          id={groupCodeId}
          data-testid="partner-hotel-group-code"
          className="mt-2.5 not-italic font-display text-[2.25rem] sm:text-[2.625rem] tracking-[0.2em] text-cream font-medium tabular-nums select-all"
        >
          {hotel.groupCode}
        </p>
        <button
          type="button"
          data-testid="copy-hotel-code-button"
          aria-describedby={groupCodeId}
          onClick={handleCopyCode}
          className={`mt-3 group editorial-action-link focus-visible:outline-antique-gold ${
            copied ? 'text-cream' : 'text-antique-gold hover:text-cream'
          }`}
        >
          <span
            className={`editorial-action-link-text ${
              copied
                ? 'border-cream'
                : 'border-antique-gold/55 group-hover:border-cream'
            }`}
          >
            {copied ? 'Código copiado' : 'Copiar código de descuento'}
          </span>
        </button>
        <span role="status" aria-live="polite" className="sr-only">
          {liveAnnouncement}
        </span>
      </div>

      {/* Beneficios Exclusivos del Convenio (lista abierta sin caja) */}
      <div className="mt-9 w-full max-w-md flex flex-col items-center">
        <h4 className="text-xs sm:text-[0.8125rem] uppercase tracking-[0.22em] text-antique-gold font-sans font-semibold">
          Beneficios del Convenio
        </h4>
        <ul
          role="list"
          data-testid="partner-hotel-benefits"
          className="mt-4 w-full divide-y divide-antique-gold/25 border-y border-antique-gold/25"
        >
          {hotel.benefits.map((benefit) => (
            <li
              key={benefit}
              className="py-3.5 font-sans text-base sm:text-[1.0625rem] text-cream/95 tracking-normal leading-[1.7]"
            >
              {benefit}
            </li>
          ))}
        </ul>
      </div>

      {/* Canales de Reservación: Teléfonos y Sitio Web */}
      <div className="mt-9 w-full max-w-md flex flex-col items-center">
        <p className="text-xs sm:text-[0.8125rem] uppercase tracking-[0.22em] text-antique-gold font-sans font-semibold">
          Reservaciones por Teléfono
        </p>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
          {hotel.reservationPhones.map((phone, index) => (
            <React.Fragment key={phone.href}>
              {index > 0 && (
                <span aria-hidden="true" className="text-antique-gold/55">
                  ·
                </span>
              )}
              <a
                href={phone.href}
                aria-label={`Llamar al ${phone.display} para reservaciones en ${hotel.name}`}
                className="group inline-flex items-center justify-center min-h-[44px] not-italic font-sans text-base sm:text-[1.0625rem] tracking-[0.06em] text-cream hover:text-antique-gold transition-colors tabular-nums font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-antique-gold"
              >
                <span className="border-b border-antique-gold/55 pb-0.5 transition-colors group-hover:border-cream">
                  {phone.display}
                </span>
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
            aria-label={`${hotel.websiteLabel} (se abre en una pestaña nueva)`}
            className="group editorial-action-link text-antique-gold hover:text-cream focus-visible:outline-antique-gold"
          >
            <span className="editorial-action-link-text border-antique-gold/55 group-hover:border-cream">
              {hotel.websiteLabel}
            </span>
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
      variant="olive-deep"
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

        <EditorialRomanNumeral numeral="IV" surface="olive" className="mb-3" />
        <p className="text-xs sm:text-[0.8125rem] uppercase tracking-[0.22em] text-antique-gold font-sans font-semibold">
          Logística y Estancia
        </p>
        <h2 className="mt-3 font-script text-[3.25rem] sm:text-[3.75rem] md:text-[4.125rem] text-cream editorial-letterpress-on-dark font-normal leading-[1.12] text-balance">
          Hospedaje
        </h2>
        <div
          aria-hidden="true"
          className="mt-5 w-px h-10 bg-antique-gold/45 mx-auto"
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
