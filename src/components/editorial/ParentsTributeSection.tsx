import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { EVENT_DETAILS, ParentGroup } from '../../config/eventDetails';
import { EditorialSurface } from './EditorialSurface';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface ParentColumnProps {
  group: ParentGroup;
}

const ParentColumn: React.FC<ParentColumnProps> = ({ group }) => (
  <div className="py-8 md:py-10 px-4 sm:px-8 flex flex-col items-center text-center">
    <h3 className="text-xs sm:text-[0.8125rem] uppercase tracking-[0.22em] text-olive editorial-letterpress font-sans font-semibold">
      {group.label}
    </h3>

    <ul className="mt-5 space-y-4">
      {group.members.map((person) => (
        <li key={person.name} className="flex flex-col items-center">
          <span className="font-display text-[1.45rem] sm:text-[1.65rem] text-espresso editorial-letterpress font-normal leading-snug">
            {person.name}
          </span>
          {person.memorialNote && (
            <p className="mt-1.5 font-display italic text-[1.0625rem] sm:text-lg text-mocha tracking-normal leading-[1.6]">
              {person.memorialNote}
            </p>
          )}
        </li>
      ))}
    </ul>
  </div>
);

export const ParentsTributeSection: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const { protocol } = EVENT_DETAILS;

  return (
    <EditorialSurface
      as="section"
      variant="paper-ivory"
      id="bendicion"
      className="w-full py-20 md:py-28 px-4 sm:px-6 scroll-mt-16"
      contentClassName="w-full max-w-3xl mx-auto"
    >
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{
          duration: prefersReducedMotion ? 0 : 0.7,
          ease: EDITORIAL_EASE,
        }}
        className="flex flex-col items-center text-center"
        data-testid="parents-tribute-section"
      >
        <p className="text-xs sm:text-[0.8125rem] uppercase tracking-[0.22em] text-mocha editorial-letterpress font-sans font-medium">
          Nuestras Familias
        </p>

        <h2 className="mt-4 font-display text-[1.75rem] sm:text-[2.125rem] md:text-[2.375rem] text-espresso editorial-letterpress font-normal leading-snug text-balance max-w-xl">
          {protocol.blessingHeading}
        </h2>

        <div
          aria-hidden="true"
          className="mt-6 w-px h-10 editorial-debossed-rule-y mx-auto"
        />

        <div className="mt-10 w-full grid grid-cols-1 md:grid-cols-2 border-y border-divider divide-y md:divide-y-0 md:divide-x divide-divider">
          <ParentColumn group={protocol.brideParents} />
          <ParentColumn group={protocol.groomParents} />
        </div>

        {/* Padrinos: se omite completamente del DOM mientras permanezca vacío */}
        {protocol.godparents.length > 0 && (
          <div className="mt-10 flex flex-col items-center text-center">
            <h3 className="text-xs sm:text-[0.8125rem] uppercase tracking-[0.22em] text-olive editorial-letterpress font-sans font-semibold">
              Nuestros Padrinos
            </h3>
            <ul className="mt-4 space-y-2.5">
              {protocol.godparents.map((person) => (
                <li
                  key={person.name}
                  className="font-display text-[1.45rem] sm:text-[1.65rem] text-espresso editorial-letterpress font-normal leading-snug"
                >
                  {person.name}
                </li>
              ))}
            </ul>
          </div>
        )}
      </motion.div>
    </EditorialSurface>
  );
};
