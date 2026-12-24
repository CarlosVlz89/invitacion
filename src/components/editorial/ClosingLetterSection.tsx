import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useGuest } from '../../context/GuestContext';
import { EVENT_DETAILS } from '../../config/eventDetails';
import { EditorialSurface } from './EditorialSurface';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const ClosingLetterSection: React.FC = () => {
  const { guest } = useGuest();
  const prefersReducedMotion = useReducedMotion();
  const { closingLetter } = EVENT_DETAILS;

  // Aislamiento estricto Tier A / Tier B (cero fugas de "fin de semana" en Tier B)
  const middleParagraph =
    guest.tier === 'A'
      ? closingLetter.tierAMiddleParagraph
      : closingLetter.tierBMiddleParagraph;

  const paragraphs: readonly string[] = [
    ...closingLetter.openingParagraphs,
    middleParagraph,
    closingLetter.closingParagraph,
  ];

  return (
    <EditorialSurface
      as="section"
      variant="paper-ivory"
      id="con-amor"
      aria-labelledby="closing-letter-heading"
      className="w-full border-t-0 py-16 sm:py-24 px-4 sm:px-6 scroll-mt-16"
      contentClassName="w-full max-w-[36rem] mx-auto text-center"
    >
      <motion.div
        data-testid="closing-letter-section"
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{
          duration: prefersReducedMotion ? 0 : 0.85,
          ease: EDITORIAL_EASE,
        }}
        className="flex flex-col items-center text-center"
      >
        <h2
          id="closing-letter-heading"
          className="font-script text-[2.125rem] sm:text-[2.75rem] text-burgundy editorial-letterpress-on-light font-normal leading-[1.2] text-balance"
        >
          {closingLetter.heading}
        </h2>

        <div
          aria-hidden="true"
          className="mt-5 mb-9 sm:mb-10 w-16 h-px bg-old-gold/65 mx-auto"
        />

        <div className="space-y-5 font-serif italic text-[1.125rem] sm:text-[1.25rem] leading-[1.8] text-[#3B302A] text-pretty">
          {paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>

        <div className="mt-10 sm:mt-12 flex flex-col items-center">
          <p className="font-serif italic text-[1.0625rem] sm:text-[1.125rem] leading-relaxed text-mocha">
            {closingLetter.signOff}
          </p>
          <p className="mt-2 font-script text-[2rem] sm:text-[2.5rem] text-burgundy editorial-letterpress-on-light font-normal leading-[1.2]">
            {closingLetter.signature.split(/(&)/).map((part, index) =>
              part === '&' ? (
                <span
                  key={index}
                  className="font-serif italic font-normal text-[0.78em] leading-none mx-[0.12em]"
                >
                  &amp;
                </span>
              ) : (
                <React.Fragment key={index}>{part}</React.Fragment>
              ),
            )}
          </p>
        </div>
      </motion.div>
    </EditorialSurface>
  );
};
