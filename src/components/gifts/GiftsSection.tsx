import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { EVENT_DETAILS } from '../../config/eventDetails';
import { copyToClipboard } from '../../utils/clipboard';
import { useToast } from '../common/ToastProvider';
import {
  EditorialRomanNumeral,
  EditorialSurface,
} from '../editorial/EditorialSurface';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

type BankCopiedField = 'clabe' | 'cuenta' | null;

export const GiftsSection: React.FC = () => {
  const { showToast } = useToast();
  const prefersReducedMotion = useReducedMotion();

  const [copiedField, setCopiedField] = useState<BankCopiedField>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');
  const copyTimerRef = useRef<number | null>(null);

  const { gifts } = EVENT_DETAILS;
  const { bankTransfer } = gifts;

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyBankField = async (
    field: Exclude<BankCopiedField, null>,
    value: string,
    successToast: string,
    errorToast: string,
  ) => {
    const ok = await copyToClipboard(value);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }

    if (ok) {
      setCopiedField(field);
      setLiveAnnouncement(successToast);
      showToast(successToast, 'olive');
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedField((current) => (current === field ? null : current));
        setLiveAnnouncement('');
        copyTimerRef.current = null;
      }, 2600);
    } else {
      setLiveAnnouncement(errorToast);
      showToast(errorToast, 'burgundy');
    }
  };

  return (
    <EditorialSurface
      as="section"
      variant="sage-linen"
      id="regalos"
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
        <EditorialRomanNumeral numeral="V" surface="sage" className="mb-3" />
        <p className="text-xs sm:text-[0.8125rem] uppercase tracking-[0.22em] text-olive-deep editorial-letterpress font-sans font-semibold">
          Detalle de Bodas
        </p>
        <h2 className="mt-3 font-script text-[3.25rem] sm:text-[3.75rem] md:text-[4.125rem] text-olive-deep editorial-letterpress-on-light font-normal leading-[1.12] text-balance">
          Mesa de Regalos
        </h2>
        <div
          aria-hidden="true"
          className="mt-5 w-px h-10 bg-olive-deep/35 mx-auto"
        />

        <p className="mt-6 max-w-xl font-sans text-base sm:text-[1.0625rem] text-mocha tracking-normal leading-[1.7] text-pretty">
          {gifts.introNote}
        </p>

        {/* Filas Editoriales Abiertas de Tiendas con Divisores 1px y Acento Oliva */}
        <ul className="mt-10 w-full border-y border-olive-deep/20 divide-y divide-olive-deep/20 text-left">
          {gifts.registries.map((registry) => (
            <li
              key={registry.id}
              className="py-6 sm:py-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
            >
              <div className="space-y-1.5">
                <h3 className="font-display text-[1.75rem] sm:text-[2rem] text-espresso editorial-letterpress font-normal leading-snug">
                  {registry.storeName}
                </h3>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-sans text-[0.9375rem] sm:text-base text-mocha tracking-normal">
                    {registry.subtitle}
                  </span>
                  <span aria-hidden="true" className="text-olive-deep/35">
                    ·
                  </span>
                  <span className="not-italic text-[0.9375rem] sm:text-base tracking-[0.06em] text-olive-deep font-sans font-semibold tabular-nums">
                    Número de evento: {registry.eventNumber}
                  </span>
                </div>
              </div>

              <a
                href={registry.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Ver mesa en ${registry.storeName} (se abre en una pestaña nueva)`}
                className="self-start sm:self-center group editorial-action-link text-olive-deep hover:text-[#2A3022] shrink-0 focus-visible:outline-olive-deep"
              >
                <span className="editorial-action-link-text border-olive-deep/45 group-hover:border-olive-deep">
                  Ver mesa en {registry.storeName}
                </span>
              </a>
            </li>
          ))}
        </ul>

        {/* Separador fino oro viejo + Datos Bancarios Santander con filete izquierdo 2px oro viejo (cero borgoña sobre lino salvia) */}
        <div
          aria-hidden="true"
          className="my-12 w-full max-w-xl h-px bg-old-gold/40 mx-auto"
        />

        <div
          data-testid="bank-transfer-block"
          className="w-full max-w-xl mx-auto border-l-2 border-old-gold/65 pl-5 sm:pl-7 py-1 text-left"
        >
          <p className="text-xs sm:text-[0.8125rem] uppercase tracking-[0.22em] text-olive-deep editorial-letterpress font-sans font-semibold">
            Transferencia Bancaria o Depósito
          </p>
          <p className="mt-2.5 font-sans text-base sm:text-[1.0625rem] text-mocha tracking-normal leading-[1.7] text-pretty">
            {bankTransfer.introNote}
          </p>

          <dl className="mt-6 divide-y divide-olive-deep/15 border-y border-olive-deep/15">
            <div className="py-3.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <dt className="text-xs sm:text-[0.8125rem] uppercase tracking-[0.16em] text-mocha font-sans font-medium">
                Banco
              </dt>
              <dd className="font-sans text-base sm:text-[1.0625rem] text-espresso font-medium">
                {bankTransfer.banco}
              </dd>
            </div>

            <div className="py-3.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <dt className="text-xs sm:text-[0.8125rem] uppercase tracking-[0.16em] text-mocha font-sans font-medium">
                Beneficiario
              </dt>
              <dd className="font-sans text-base sm:text-[1.0625rem] text-espresso font-medium">
                {bankTransfer.beneficiario}
              </dd>
            </div>

            <div className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="space-y-1">
                <dt className="text-xs sm:text-[0.8125rem] uppercase tracking-[0.16em] text-mocha font-sans font-medium">
                  CLABE Interbancaria
                </dt>
                <dd className="not-italic font-sans text-base sm:text-[1.0625rem] tracking-[0.08em] text-espresso font-semibold tabular-nums select-all break-all">
                  {bankTransfer.clabe}
                </dd>
              </div>
              <button
                type="button"
                data-testid="copy-clabe-button"
                onClick={() =>
                  handleCopyBankField(
                    'clabe',
                    bankTransfer.clabe,
                    'CLABE copiada al portapapeles',
                    'No fue posible copiar la CLABE. Por favor selecciónala manualmente.',
                  )
                }
                className={`self-start sm:self-center group editorial-action-link shrink-0 focus-visible:outline-olive-deep ${
                  copiedField === 'clabe'
                    ? 'text-olive'
                    : 'text-olive-deep hover:text-[#2A3022]'
                }`}
              >
                <span
                  className={`editorial-action-link-text ${
                    copiedField === 'clabe'
                      ? 'border-olive'
                      : 'border-olive-deep/45 group-hover:border-olive-deep'
                  }`}
                >
                  {copiedField === 'clabe' ? 'CLABE copiada' : 'Copiar CLABE'}
                </span>
              </button>
            </div>

            <div className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="space-y-1">
                <dt className="text-xs sm:text-[0.8125rem] uppercase tracking-[0.16em] text-mocha font-sans font-medium">
                  Número de cuenta
                </dt>
                <dd className="not-italic font-sans text-base sm:text-[1.0625rem] tracking-[0.08em] text-espresso font-semibold tabular-nums select-all">
                  {bankTransfer.cuenta}
                </dd>
              </div>
              <button
                type="button"
                data-testid="copy-account-button"
                onClick={() =>
                  handleCopyBankField(
                    'cuenta',
                    bankTransfer.cuenta,
                    'Número de cuenta copiado al portapapeles',
                    'No fue posible copiar el número de cuenta. Por favor selecciónalo manualmente.',
                  )
                }
                className={`self-start sm:self-center group editorial-action-link shrink-0 focus-visible:outline-olive-deep ${
                  copiedField === 'cuenta'
                    ? 'text-olive'
                    : 'text-olive-deep hover:text-[#2A3022]'
                }`}
              >
                <span
                  className={`editorial-action-link-text ${
                    copiedField === 'cuenta'
                      ? 'border-olive'
                      : 'border-olive-deep/45 group-hover:border-olive-deep'
                  }`}
                >
                  {copiedField === 'cuenta' ? 'Cuenta copiada' : 'Copiar cuenta'}
                </span>
              </button>
            </div>
          </dl>

          <span role="status" aria-live="polite" className="sr-only">
            {liveAnnouncement}
          </span>
        </div>

        <p className="mt-12 font-display italic text-lg sm:text-[1.25rem] text-mocha editorial-letterpress leading-[1.65] text-pretty">
          {gifts.closingNote}
        </p>
      </motion.div>
    </EditorialSurface>
  );
};
