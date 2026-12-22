import React, { useCallback, useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useGuest } from '../../context/GuestContext';
import envelopeTopFlap from '../../assets/images/envelope-top-flap.webp';
import envelopeLowerBody from '../../assets/images/envelope-lower-body.webp';
import envelopeTopLining from '../../assets/images/envelope-top-lining.webp';
import waxSealImg from '../../assets/images/wax-seal-burgundy.webp';

const FLAP_EASE: [number, number, number, number] = [0.42, 0.02, 0.35, 1];
const EXIT_EASE: [number, number, number, number] = [0.4, 0, 0.2, 1];

const FLAP_DELAY_S = 0.04;
const FLAP_DURATION_S = 1.45;
const EXIT_DELAY_S = 1.25;
const EXIT_DURATION_S = 0.65;

const FULL_FALLBACK_TIMEOUT_MS = 2150;
const REDUCED_FALLBACK_TIMEOUT_MS = 480;

export const WaxSealEntrance: React.FC = () => {
  const {
    guest,
    isOpened,
    isOpening,
    startEnvelopeOpening,
    completeEnvelopeOpen,
    unlockAndPlayAudio,
  } = useGuest();

  const prefersReducedMotion = useReducedMotion();
  const hasCompletedRef = useRef(false);

  const finalizeOpen = useCallback(() => {
    if (hasCompletedRef.current) return;
    hasCompletedRef.current = true;
    completeEnvelopeOpen();
  }, [completeEnvelopeOpen]);

  // Respaldo determinista si el navegador suspende frames en segundo plano
  useEffect(() => {
    if (!isOpening || isOpened) return;

    const timeoutMs = prefersReducedMotion
      ? REDUCED_FALLBACK_TIMEOUT_MS
      : FULL_FALLBACK_TIMEOUT_MS;

    const timerId = window.setTimeout(() => {
      finalizeOpen();
    }, timeoutMs);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [finalizeOpen, isOpened, isOpening, prefersReducedMotion]);

  if (isOpened) {
    return null;
  }

  const handleSealClick = () => {
    if (isOpening || isOpened) return;

    // 1. Desbloqueo síncrono de audio DENTRO del gesto de usuario (requerido por Safari iOS)
    unlockAndPlayAudio();

    // 2. Disparar secuencia de apertura realista hacia arriba
    startEnvelopeOpening();
  };

  const recipientName = guest?.nombreMostrar?.trim() ?? '';

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Sobre de invitación de boda de Montserrat y Gerardo"
      data-testid="wax-seal-entrance"
      initial={{ opacity: 1 }}
      animate={
        isOpening && prefersReducedMotion ? { opacity: 0 } : { opacity: 1 }
      }
      transition={
        prefersReducedMotion
          ? { duration: 0.35, ease: 'easeOut' }
          : { duration: 0.15 }
      }
      onAnimationComplete={() => {
        if (isOpening && prefersReducedMotion) {
          finalizeOpen();
        }
      }}
      className={`fixed inset-0 z-50 flex h-[100dvh] w-full items-center justify-center overflow-hidden select-none ${
        isOpening ? 'pointer-events-none' : ''
      }`}
    >
      {/* Fondo exterior verde oliva profundo mate sincronizado con salida ágil (1.25s - 1.90s) */}
      <motion.div
        aria-hidden="true"
        data-testid="envelope-backdrop"
        initial={{ opacity: 1 }}
        animate={
          isOpening && !prefersReducedMotion ? { opacity: 0 } : { opacity: 1 }
        }
        transition={{
          delay: prefersReducedMotion ? 0 : EXIT_DELAY_S,
          duration: prefersReducedMotion ? 0 : EXIT_DURATION_S,
          ease: EXIT_EASE,
        }}
        className="pointer-events-none absolute inset-0 editorial-envelope-olive-backdrop"
      />

      {/* Escenario Fotográfico Full-Bleed Cover 1920×1229 — Salida ágil (1.25s - 1.90s) */}
      <motion.div
        data-testid="envelope-body"
        initial={{ y: '0vh', opacity: 1 }}
        animate={
          isOpening && !prefersReducedMotion
            ? { y: '10vh', opacity: 0 }
            : { y: '0vh', opacity: 1 }
        }
        transition={{
          delay: prefersReducedMotion ? 0 : EXIT_DELAY_S,
          duration: prefersReducedMotion ? 0 : EXIT_DURATION_S,
          ease: EXIT_EASE,
        }}
        onAnimationComplete={() => {
          if (isOpening && !prefersReducedMotion) {
            finalizeOpen();
          }
        }}
        className="relative z-10 editorial-envelope-cover-stage editorial-envelope-stage transform-gpu will-change-transform"
      >
        {/* Capa 1 (z-0): Interior en papel algodón crema visible por la abertura V al subir la solapa */}
        <div
          aria-hidden="true"
          data-testid="envelope-interior"
          className="pointer-events-none absolute inset-0 z-0 editorial-cotton-paper"
        />

        {/* Capa 2 (z-10): Cuerpo inferior fotográfico 1920×1229 con pliegues y relieves reales */}
        <img
          src={envelopeLowerBody}
          alt=""
          aria-hidden="true"
          data-testid="envelope-lower-body"
          width={1920}
          height={1229}
          loading="eager"
          decoding="sync"
          fetchPriority="high"
          draggable={false}
          className="pointer-events-none absolute inset-0 z-10 h-full w-full object-fill select-none"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 editorial-envelope-desktop-tooth editorial-envelope-tooth-lower"
        />

        {/* Capa 3 (z-20): Solapa superior 3D con sello adherido y bisagra (0.04s - 1.49s) */}
        <motion.div
          data-testid="envelope-flap-top"
          initial={{ rotateX: 0 }}
          animate={
            isOpening && !prefersReducedMotion ? { rotateX: 104 } : { rotateX: 0 }
          }
          transition={{
            delay: prefersReducedMotion ? 0 : FLAP_DELAY_S,
            duration: prefersReducedMotion ? 0 : FLAP_DURATION_S,
            ease: FLAP_EASE,
          }}
          className="pointer-events-none absolute inset-0 z-20 editorial-envelope-flap-hinge transform-gpu will-change-transform"
        >
          {/* Cara Frontal: Fotografía de solapa superior + destinatario + sello adherido */}
          <div className="absolute inset-0 editorial-envelope-face-front">
            <img
              src={envelopeTopFlap}
              alt=""
              aria-hidden="true"
              width={1920}
              height={1229}
              loading="eager"
              decoding="sync"
              fetchPriority="high"
              draggable={false}
              className="pointer-events-none absolute inset-0 h-full w-full object-fill select-none"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 editorial-envelope-desktop-tooth editorial-envelope-tooth-top"
            />

            {recipientName && (
              <div className="pointer-events-none absolute left-1/2 top-[10.5%] sm:top-[10%] z-10 w-[min(82vw,360px)] -translate-x-1/2 text-center">
                <p className="font-sans text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.34em] editorial-envelope-letterpress opacity-85">
                  Para
                </p>
                <p
                  data-testid="envelope-recipient-name"
                  className="mt-1.5 sm:mt-2 font-script text-[2rem] sm:text-[2.35rem] font-normal leading-[1.12] text-balance editorial-envelope-letterpress"
                >
                  {recipientName}
                </p>
              </div>
            )}

            {/* Sello de lacre borgoña adherido a la solapa superior (sube sólido a opacity: 1 al girar la solapa) */}
            <div
              className={`absolute left-[49.96%] top-[54.52%] z-20 aspect-square w-[14.04%] -translate-x-1/2 -translate-y-1/2 backface-hidden ${
                isOpening ? 'pointer-events-none' : 'pointer-events-auto'
              }`}
            >
              <motion.button
                type="button"
                onClick={handleSealClick}
                disabled={isOpening}
                whileHover={
                  prefersReducedMotion || isOpening ? undefined : { scale: 1.03 }
                }
                whileTap={
                  prefersReducedMotion || isOpening ? undefined : { scale: 0.96 }
                }
                aria-label="Abrir invitación de Montserrat y Gerardo"
                className={`editorial-seal-button group relative z-10 flex h-full w-full cursor-pointer items-center justify-center rounded-full backface-hidden transform-gpu will-change-transform focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cream disabled:cursor-default ${
                  isOpening ? 'pointer-events-none' : 'pointer-events-auto'
                }`}
              >
                <img
                  src={waxSealImg}
                  alt=""
                  aria-hidden="true"
                  width={337}
                  height={337}
                  loading="eager"
                  decoding="sync"
                  fetchPriority="high"
                  draggable={false}
                  className="pointer-events-none h-full w-full object-contain select-none editorial-real-wax-seal-shadow"
                />

                {!isOpening && !prefersReducedMotion && (
                  <span
                    aria-hidden="true"
                    data-testid="wax-seal-sheen"
                    className="editorial-seal-sheen z-20"
                  />
                )}
              </motion.button>
            </div>
          </div>

          {/* Cara Trasera: Forro interior crema en papel algodón 1920×1229 con silueta exacta */}
          <div
            aria-hidden="true"
            className="absolute inset-0 editorial-envelope-face-back"
          >
            <img
              src={envelopeTopLining}
              alt=""
              width={1920}
              height={1229}
              loading="eager"
              decoding="sync"
              draggable={false}
              className="pointer-events-none absolute inset-0 h-full w-full object-fill select-none"
            />
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};
