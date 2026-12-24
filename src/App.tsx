import React, { useState } from 'react';
import { GuestProvider, useGuest } from './context/GuestContext';
import { ToastProvider } from './components/common/ToastProvider';
import { EditorialNav } from './components/common/EditorialNav';
import { FloatingAudioPlayer } from './components/common/FloatingAudioPlayer';
import { WaxSealEntrance } from './components/editorial/WaxSealEntrance';
import { HeroSection } from './components/editorial/HeroSection';
import { PersonalNoteSection } from './components/editorial/PersonalNoteSection';
import { ParentsTributeSection } from './components/editorial/ParentsTributeSection';
import { CountdownBand } from './components/editorial/CountdownBand';
import { EditorialSurface } from './components/editorial/EditorialSurface';
import { EditorialPhotoDivider } from './components/editorial/EditorialPhotoDivider';
import waxSealImg from './assets/images/wax-seal-burgundy.webp';
import { VenueSection } from './components/logistics/VenueSection';
import { ItinerarySection } from './components/itinerary/ItinerarySection';
import { DressCodeSection } from './components/dresscode/DressCodeSection';
import { LodgingSection } from './components/logistics/LodgingSection';
import { GiftsSection } from './components/gifts/GiftsSection';
import { RsvpSection } from './components/rsvp/RsvpSection';
import { ClosingLetterSection } from './components/editorial/ClosingLetterSection';
import { GuestLookupModal } from './components/rsvp/GuestLookupModal';

const EditorialExperience: React.FC = () => {
  const { guest, guestLookupError, isOpened, audioUnlocked, isPlaying } =
    useGuest();
  const [isLookupModalOpen, setIsLookupModalOpen] = useState(false);

  const footerDateLabel =
    guest.tier === 'A'
      ? '16 & 17 de Julio, 2027'
      : 'Sábado 17 de Julio, 2027';

  return (
    <div
      data-audio-unlocked={audioUnlocked ? 'true' : 'false'}
      data-audio-playing={isPlaying ? 'true' : 'false'}
      data-envelope-opened={isOpened ? 'true' : 'false'}
      data-guest-tier={guest.tier}
      className="min-h-screen bg-cream text-espresso selection:bg-burgundy selection:text-cream"
    >
      {/* Capa de Bienvenida C00: Sobre Editorial 3D + Doble Hoja Vellum */}
      <WaxSealEntrance />

      {/* Navegación Editorial Discreta (visible tras abrir el sobre) */}
      <EditorialNav />

      {/* Aviso sutil si la URL traía un ?guest=ID inexistente (mantiene vista Tier B genérica) */}
      {isOpened && guestLookupError && (
        <div
          role="status"
          data-testid="guest-lookup-notice"
          className="w-full bg-card/95 border-b border-divider/85 px-4 pt-20 pb-3.5"
        >
          <div className="max-w-3xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2.5 text-center sm:text-left">
            <p className="font-sans text-[0.9375rem] sm:text-base text-mocha tracking-wide leading-relaxed">
              No logramos identificar tu código de enlace. Estás viendo la invitación general.
            </p>
            <button
              type="button"
              onClick={() => setIsLookupModalOpen(true)}
              className="shrink-0 inline-flex items-center justify-center min-h-[44px] border-b border-burgundy/70 pb-0.5 text-burgundy hover:border-espresso hover:text-espresso transition-colors text-[0.9375rem] sm:text-base uppercase tracking-[0.12em] font-sans font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy"
            >
              Ingresar mi código
            </button>
          </div>
        </div>
      )}

      {/* Experiencia Editorial Principal (inert mientras el sobre permanece cerrado) */}
      <main className="relative" inert={!isOpened}>
        <HeroSection />
        <PersonalNoteSection />
        <ParentsTributeSection />
        <CountdownBand />
        <VenueSection />
        <ItinerarySection />
        <EditorialPhotoDivider />
        <DressCodeSection />
        <LodgingSection />
        <GiftsSection />
        <RsvpSection onOpenLookup={() => setIsLookupModalOpen(true)} />
        <ClosingLetterSection />
      </main>

      {/* Footer Editorial en Deep Burgundy (#4F141C) */}
      <footer inert={!isOpened}>
        <EditorialSurface
          as="div"
          variant="relief-dark"
          textureAssetKey="countdownReliefBg"
          className="w-full border-b-0"
          contentClassName="py-14 px-4 text-center flex flex-col items-center"
        >
          <img
            src={waxSealImg}
            alt=""
            aria-hidden="true"
            width={337}
            height={337}
            loading="lazy"
            decoding="async"
            data-testid="footer-wax-seal"
            className="w-[72px] h-[72px] sm:w-[84px] sm:h-[84px] mb-3 object-contain select-none pointer-events-none editorial-wax-seal-on-dark"
          />
          <p className="font-script text-[2.75rem] sm:text-5xl text-cream leading-none">
            Montserrat{' '}
            <span className="font-serif italic font-normal text-[0.78em] leading-none mx-[0.12em]">
              &amp;
            </span>{' '}
            Gerardo
          </p>
          <p className="mt-3.5 text-sm sm:text-[0.9375rem] uppercase tracking-[0.2em] text-cream/92 font-sans font-medium">
            {footerDateLabel}
          </p>
        </EditorialSurface>
      </footer>

      {/* Modal de Búsqueda de Código / Contacto para Invitados No Identificados */}
      <GuestLookupModal
        isOpen={isLookupModalOpen}
        onClose={() => setIsLookupModalOpen(false)}
      />

      {/* Reproductor Flotante de Audio Ambiental */}
      <FloatingAudioPlayer />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ToastProvider>
      <GuestProvider>
        <EditorialExperience />
      </GuestProvider>
    </ToastProvider>
  );
};

export default App;
