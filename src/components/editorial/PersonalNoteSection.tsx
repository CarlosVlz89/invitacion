import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useGuest } from '../../context/GuestContext';
import { EditorialSurface } from './EditorialSurface';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const PersonalNoteSection: React.FC = () => {
  const { guest, isIdentifiedGuest } = useGuest();
  const prefersReducedMotion = useReducedMotion();

  const personalNote = guest.notaPersonal?.trim() ?? '';

  // Cero nodos en DOM si no hay invitado identificado o notaPersonal está vacía
  if (!isIdentifiedGuest || personalNote.length === 0) {
    return null;
  }

  return (
    <EditorialSurface
      as="section"
      variant="paper-ivory"
      id="dedicatoria"
      className="w-full py-16 md:py-24 px-4 sm:px-6 scroll-mt-16"
      contentClassName="w-full max-w-2xl mx-auto"
    >
      <motion.div
        data-testid="personal-note-section"
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{
          duration: prefersReducedMotion ? 0 : 0.7,
          ease: EDITORIAL_EASE,
        }}
        className="w-full border-y border-divider py-10 sm:py-12 px-4 sm:px-10 flex flex-col items-center text-center"
      >
        <p className="text-xs sm:text-[0.8125rem] uppercase tracking-[0.22em] text-olive editorial-letterpress font-sans font-semibold">
          Nota personal
        </p>

        <div
          aria-hidden="true"
          className="my-5 w-10 h-px editorial-debossed-rule-x"
        />

        <blockquote className="max-w-xl font-display italic text-[1.375rem] sm:text-[1.625rem] text-espresso editorial-letterpress font-normal leading-[1.65] text-pretty whitespace-pre-line">
          “{personalNote}”
        </blockquote>

        <p className="mt-6 font-display italic text-lg sm:text-xl text-mocha editorial-letterpress tracking-normal">
          — Montserrat &amp; Gerardo
        </p>
      </motion.div>
    </EditorialSurface>
  );
};
