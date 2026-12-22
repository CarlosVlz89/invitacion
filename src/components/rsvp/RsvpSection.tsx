import React, {
  useEffect,
  useId,
  useMemo,
  useOptimistic,
  useState,
  useTransition,
} from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, PencilLine, Users, XCircle } from 'lucide-react';
import { useGuest } from '../../context/GuestContext';
import {
  createRsvpSchema,
  Guest,
  GuestEstado,
  RsvpFormValues,
  RsvpSubmissionInput,
} from '../../types/rsvp';
import {
  buildOptimisticRsvpPreview,
  submitRsvpResponse,
} from '../../services/rsvpService';
import {
  buildGuestHelpWhatsAppUrl,
  buildParticipationWhatsAppUrl,
  buildRsvpWhatsAppUrl,
} from '../../services/whatsappService';
import { downloadWeddingCalendarIcs } from '../../utils/calendarIcs';
import { downloadWeddingDigitalPass } from '../../utils/digitalPass';
import { useToast } from '../common/ToastProvider';
import { getEditorialAsset } from '../../config/editorialAssets';
import { EVENT_DETAILS } from '../../config/eventDetails';
import {
  EditorialRomanNumeral,
  EditorialSurface,
} from '../editorial/EditorialSurface';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export interface RsvpSectionProps {
  onOpenLookup: () => void;
}

interface OptimisticRsvpView {
  readonly estado: GuestEstado;
  readonly asistentesConfirmados: number;
  readonly nombresAcompanantes: readonly string[];
  readonly restricciones: string;
  readonly cancionSugerida: string;
  readonly correo: string;
  readonly whatsappUrl: string;
  readonly isSaving: boolean;
}

function buildDefaultFormValues(guest: Guest): RsvpFormValues {
  const safeMaxPases = Math.max(1, guest.pasesAsignados);
  const isDeclined = guest.estado === 'Declinado';
  const existingNames = guest.nombresAcompanantes.slice(0, safeMaxPases);

  const initialCount = isDeclined
    ? 0
    : existingNames.length > 0
      ? existingNames.length
      : Math.min(Math.max(guest.asistentesConfirmados, 1), safeMaxPases);

  const initialAttendees =
    existingNames.length > 0
      ? existingNames.map((nombre) => ({ nombre }))
      : Array.from({ length: Math.max(1, initialCount) }, () => ({
          nombre: '',
        }));

  return {
    estado: isDeclined ? 'Declinado' : 'Confirmado',
    asistentesConfirmados: isDeclined ? 0 : initialAttendees.length,
    acompanantes: isDeclined ? [] : initialAttendees,
    correo: isDeclined ? '' : (guest.correo ?? ''),
    restricciones: guest.restricciones ?? '',
    cancionSugerida: guest.cancionSugerida ?? '',
  };
}

function buildCommittedView(guest: Guest): OptimisticRsvpView {
  const responseEstado =
    guest.estado === 'Declinado' ? 'Declinado' : 'Confirmado';

  return {
    estado: guest.estado,
    asistentesConfirmados: guest.asistentesConfirmados,
    nombresAcompanantes: guest.nombresAcompanantes,
    restricciones: guest.restricciones ?? '',
    cancionSugerida: guest.cancionSugerida ?? '',
    correo: guest.correo ?? '',
    whatsappUrl: buildRsvpWhatsAppUrl(guest, {
      estado: responseEstado,
      asistentesConfirmados: guest.asistentesConfirmados,
      nombresAcompanantes: guest.nombresAcompanantes,
      restricciones: guest.restricciones,
      cancionSugerida: guest.cancionSugerida,
    }),
    isSaving: false,
  };
}

export const RsvpSection: React.FC<RsvpSectionProps> = ({ onOpenLookup }) => {
  const { guest, isGenericGuest, isLoadingGuest, applyGuestRsvpUpdate } =
    useGuest();
  const { showToast } = useToast();
  const prefersReducedMotion = useReducedMotion();

  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [isGeneratingPass, setIsGeneratingPass] = useState<boolean>(false);
  const [branchFailed, setBranchFailed] = useState<boolean>(false);
  const [isPending, startTransition] = useTransition();

  const isParticipation =
    !isGenericGuest &&
    (guest.tipoInvitacion === 'participacion' || guest.pasesAsignados === 0);

  const botanicalBranchAsset = getEditorialAsset('botanicalEmbossBranch');
  const botanicalBranchSrc = !branchFailed
    ? botanicalBranchAsset.resolvedSrc
    : null;

  const emailFieldId = useId();
  const emailHintId = useId();
  const emailErrorId = useId();
  const songFieldId = useId();
  const songHintId = useId();
  const songErrorId = useId();
  const dietaryFieldId = useId();
  const dietaryErrorId = useId();
  const passCountSelectId = useId();

  const committedView = useMemo(() => buildCommittedView(guest), [guest]);
  const [optimisticView, setOptimisticView] = useOptimistic<
    OptimisticRsvpView,
    OptimisticRsvpView
  >(committedView, (_current, next) => next);

  const schema = useMemo(
    () => createRsvpSchema(Math.max(1, guest.pasesAsignados)),
    [guest.pasesAsignados],
  );

  const defaultValues = useMemo(() => buildDefaultFormValues(guest), [guest]);

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    clearErrors,
    reset,
    formState: { errors },
  } = useForm<RsvpFormValues>({
    resolver: zodResolver(schema),
    defaultValues,
    mode: 'onTouched',
    shouldFocusError: true,
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'acompanantes',
  });

  // Sincronizar formulario si el invitado activo cambia (ej. tras cargar de Firestore o GuestLookupModal)
  useEffect(() => {
    reset(buildDefaultFormValues(guest));
    setIsEditing(false);
  }, [guest, reset]);

  const estadoSeleccionado = watch('estado');
  const willAttend = estadoSeleccionado === 'Confirmado';
  const safeMaxPases = Math.max(1, guest.pasesAsignados);
  const currentPassCount = Math.min(Math.max(fields.length, 1), safeMaxPases);

  const handlePassCountChange = (targetCount: number) => {
    const clampedCount = Math.min(Math.max(1, targetCount), safeMaxPases);

    if (clampedCount > fields.length) {
      for (let i = fields.length; i < clampedCount; i += 1) {
        append({ nombre: '' });
      }
    } else if (clampedCount < fields.length) {
      for (let i = fields.length - 1; i >= clampedCount; i -= 1) {
        remove(i);
      }
    }

    setValue('asistentesConfirmados', clampedCount, { shouldValidate: false });
  };

  const handleAttendanceChoice = (confirmAttendance: boolean) => {
    if (confirmAttendance) {
      setValue('estado', 'Confirmado', { shouldValidate: false });
      if (fields.length === 0) {
        append({ nombre: '' });
        setValue('asistentesConfirmados', 1, { shouldValidate: false });
      } else {
        setValue('asistentesConfirmados', fields.length, {
          shouldValidate: false,
        });
      }
    } else {
      setValue('estado', 'Declinado', { shouldValidate: false });
      setValue('asistentesConfirmados', 0, { shouldValidate: false });
      setValue('correo', '', {
        shouldValidate: false,
        shouldDirty: false,
        shouldTouch: false,
      });
      clearErrors([
        'correo',
        'acompanantes',
        'asistentesConfirmados',
        'restricciones',
        'cancionSugerida',
      ]);
    }
  };

  const onValidSubmit = (values: RsvpFormValues) => {
    const isConfirmed = values.estado === 'Confirmado';
    const clampedNames = isConfirmed
      ? values.acompanantes
          .slice(0, safeMaxPases)
          .map((person) => person.nombre.trim())
      : [];

    const payload: RsvpSubmissionInput = {
      estado: values.estado,
      asistentesConfirmados: isConfirmed ? clampedNames.length : 0,
      nombresAcompanantes: clampedNames,
      correo: isConfirmed ? (values.correo ?? '') : '',
      restricciones: isConfirmed ? (values.restricciones ?? '') : '',
      cancionSugerida: isConfirmed ? (values.cancionSugerida ?? '') : '',
    };

    const preview = buildOptimisticRsvpPreview(guest, payload);

    startTransition(async () => {
      // Transición optimista instantánea (UI de éxito sin pantallas bloqueantes)
      setOptimisticView({
        estado: preview.estado,
        asistentesConfirmados: preview.asistentesConfirmados,
        nombresAcompanantes: preview.nombresAcompanantes,
        restricciones: preview.restricciones,
        cancionSugerida: preview.cancionSugerida,
        correo: preview.correo,
        whatsappUrl: preview.whatsappUrl,
        isSaving: true,
      });
      setIsEditing(false);

      try {
        const savedResult = await submitRsvpResponse(guest, payload);
        applyGuestRsvpUpdate(savedResult);
        showToast(
          savedResult.estado === 'Confirmado'
            ? '¡Asistencia confirmada! Ya puedes agregar el evento a tu calendario o descargar tu pase digital.'
            : 'Hemos registrado tu respuesta con mucho cariño.',
          'olive',
        );
      } catch (error: unknown) {
        // Safe rollback: React 19 revierte optimisticView automáticamente al terminar la transición
        setIsEditing(true);
        const errorMessage =
          error instanceof Error
            ? error.message
            : 'No pudimos guardar tu confirmación. Por favor intenta nuevamente.';
        showToast(errorMessage, 'burgundy');
      }
    });
  };

  const handleDownloadIcs = () => {
    downloadWeddingCalendarIcs(guest.tier);
    showToast('Archivo de calendario (.ics) descargado.', 'olive');
  };

  const handleDownloadDigitalPass = async () => {
    if (isGeneratingPass) return;
    setIsGeneratingPass(true);
    try {
      const ok = await downloadWeddingDigitalPass(guest, {
        asistentesConfirmados: optimisticView.asistentesConfirmados,
        nombresAcompanantes: optimisticView.nombresAcompanantes,
      });
      if (ok) {
        showToast('Pase digital descargado en tu dispositivo.', 'olive');
      } else {
        showToast(
          'No pudimos generar el pase digital en este navegador.',
          'burgundy',
        );
      }
    } catch {
      showToast(
        'No pudimos generar el pase digital. Intenta nuevamente.',
        'burgundy',
      );
    } finally {
      setIsGeneratingPass(false);
    }
  };

  const passAllocationCopy =
    guest.pasesAsignados === 1
      ? 'Hemos reservado 1 pase para ti'
      : `Hemos reservado ${guest.pasesAsignados} pases para tu familia`;

  const passOptions = Array.from({ length: safeMaxPases }, (_, idx) => idx + 1);

  const showSummaryView =
    !isGenericGuest &&
    !isParticipation &&
    (optimisticView.estado === 'Confirmado' ||
      optimisticView.estado === 'Declinado') &&
    !isEditing;

  return (
    <EditorialSurface
      as="section"
      variant="paper-ivory"
      id="rsvp"
      className="w-full py-16 sm:py-24 px-4 sm:px-6 lg:px-8 scroll-mt-14"
      contentClassName="w-full max-w-2xl mx-auto"
    >
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{
          duration: prefersReducedMotion ? 0 : 0.7,
          ease: EDITORIAL_EASE,
        }}
      >
        <EditorialSurface
          as="article"
          variant="letterpress-card"
          textureAssetKey="botanicalCardFrame"
          sideDecoration={
            botanicalBranchSrc ? (
              <div
                aria-hidden="true"
                className="pointer-events-none select-none absolute inset-3.5 sm:inset-5 overflow-hidden z-[2]"
              >
                <img
                  src={botanicalBranchSrc}
                  alt=""
                  aria-hidden="true"
                  width={botanicalBranchAsset.recommendedDimensions.width}
                  height={botanicalBranchAsset.recommendedDimensions.height}
                  loading="lazy"
                  decoding="async"
                  onError={() => setBranchFailed(true)}
                  className="pointer-events-none select-none absolute -left-2 sm:-left-1 top-1/2 -translate-y-1/2 w-14 sm:w-20 md:w-24 h-auto opacity-45 sm:opacity-55 mix-blend-multiply"
                />
                <img
                  src={botanicalBranchSrc}
                  alt=""
                  aria-hidden="true"
                  width={botanicalBranchAsset.recommendedDimensions.width}
                  height={botanicalBranchAsset.recommendedDimensions.height}
                  loading="lazy"
                  decoding="async"
                  onError={() => setBranchFailed(true)}
                  className="pointer-events-none select-none absolute -right-2 sm:-right-1 top-1/2 -translate-y-1/2 w-14 sm:w-20 md:w-24 h-auto -scale-x-100 opacity-45 sm:opacity-55 mix-blend-multiply"
                />
              </div>
            ) : undefined
          }
          className="w-full"
          contentClassName="px-6 py-10 sm:px-12 sm:py-14"
        >
          {/* Rama Exclusiva: Tarjeta Editorial de Participación (0 pases, sin formulario ni fecha límite) */}
          {isParticipation ? (
            <div
              data-testid="rsvp-participation-card"
              className="flex flex-col items-center text-center space-y-6"
            >
              <div className="flex flex-col items-center pt-3 sm:pt-4">
                <EditorialRomanNumeral
                  numeral="VI"
                  surface="light"
                  className="mb-3"
                />
                <p className="text-xs sm:text-[0.8125rem] uppercase tracking-[0.22em] text-burgundy editorial-letterpress font-sans font-semibold">
                  Con Especial Cariño
                </p>
                <h2 className="mt-2 font-script text-[3.25rem] sm:text-[3.75rem] md:text-[4.125rem] text-burgundy editorial-letterpress-on-light font-normal leading-[1.12] text-balance">
                  Participación de Boda
                </h2>
                <div
                  aria-hidden="true"
                  className="mt-4 w-px h-8 bg-burgundy/35 mx-auto"
                />
              </div>

              <div className="w-full border-y border-divider py-5">
                <p className="font-display text-[1.625rem] sm:text-[1.875rem] text-espresso editorial-letterpress font-normal leading-snug">
                  {guest.nombreMostrar}
                </p>
              </div>

              <p className="max-w-md font-sans text-base sm:text-[1.0625rem] text-mocha tracking-normal leading-[1.7] text-pretty">
                Con inmensa ilusión compartimos con ustedes la noticia de nuestra
                unión. Aunque en esta ocasión nuestra celebración será íntima, su
                cariño, pensamiento y bendición nos acompañarán siempre en este
                nuevo comienzo.
              </p>

              <div className="w-full max-w-md pt-2">
                <a
                  href={buildParticipationWhatsAppUrl(guest)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="participation-whatsapp-button"
                  className="w-full inline-flex items-center justify-center px-6 py-3.5 min-h-[48px] rounded-sm bg-burgundy text-cream hover:bg-burgundy-hover transition-colors text-[0.9375rem] sm:text-base uppercase tracking-[0.12em] font-sans font-medium shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-burgundy"
                >
                  Enviar buenos deseos por WhatsApp
                </a>
              </div>
            </div>
          ) : (
            <>
              {/* Encabezado de Sección RSVP */}
              <div className="flex flex-col items-center text-center pt-3 sm:pt-4 mb-8">
                <EditorialRomanNumeral
                  numeral="VI"
                  surface="light"
                  className="mb-3"
                />
                <p className="text-xs sm:text-[0.8125rem] uppercase tracking-[0.24em] text-burgundy editorial-letterpress font-sans font-semibold">
                  RSVP
                </p>
                <h2 className="mt-2 font-script text-[3.25rem] sm:text-[3.75rem] md:text-[4.125rem] text-burgundy editorial-letterpress-on-light font-normal leading-[1.12] text-balance">
                  Confirmación de Asistencia
                </h2>
                <div
                  aria-hidden="true"
                  className="mt-4 w-px h-8 bg-burgundy/35 mx-auto"
                />
                <p
                  data-testid="rsvp-deadline"
                  className="mt-4 text-[0.9375rem] sm:text-base uppercase tracking-[0.14em] text-mocha editorial-letterpress font-sans font-medium"
                >
                  {EVENT_DETAILS.rsvp.deadlineNote}
                </p>
              </div>

              {isLoadingGuest ? (
                <div className="py-10 text-center">
                  <p className="text-[0.9375rem] uppercase tracking-[0.16em] text-mocha font-sans">
                    Cargando tu invitación…
                  </p>
                </div>
              ) : isGenericGuest ? (
                /* Rama 1: Invitado Genérico (URL sin ?guest=ID o slug no encontrado) */
                <div
                  data-testid="rsvp-generic-card"
                  className="flex flex-col items-center text-center space-y-6"
                >
                  <p className="max-w-md font-sans text-base sm:text-[1.0625rem] text-mocha tracking-normal leading-[1.7] text-pretty">
                    Cada invitación está personalizada con los pases reservados
                    especialmente para tu familia. Ingresa tu código de
                    invitación o contáctanos para recibir tu enlace personal.
                  </p>

                  <div className="w-full max-w-md flex flex-col items-center gap-4">
                    <button
                      type="button"
                      onClick={onOpenLookup}
                      className="w-full inline-flex items-center justify-center px-6 py-3.5 min-h-[48px] rounded-sm bg-burgundy text-cream hover:bg-burgundy-hover transition-colors text-[0.9375rem] sm:text-base uppercase tracking-[0.12em] font-sans font-medium shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-burgundy"
                    >
                      Ingresar mi código de invitación
                    </button>

                    <a
                      href={buildGuestHelpWhatsAppUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center min-h-[44px] border-b border-olive/70 pb-1 text-[0.9375rem] sm:text-base uppercase tracking-[0.12em] text-olive hover:border-burgundy hover:text-burgundy transition-colors font-sans font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-olive"
                    >
                      Contactar a los novios por WhatsApp
                    </a>
                  </div>
                </div>
              ) : showSummaryView ? (
                /* Rama 2: Vista de Estado Confirmado / Declinado (UI Optimista React 19 + Concierge) */
                <div
                  data-testid="rsvp-confirmation-summary"
                  data-rsvp-status={optimisticView.estado}
                  className="flex flex-col items-center text-center space-y-6"
                >
                  {optimisticView.estado === 'Confirmado' ? (
                    <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-olive text-cream text-[0.8125rem] sm:text-sm uppercase tracking-[0.14em] font-sans font-medium shadow-sm">
                      <CheckCircle2 aria-hidden="true" className="w-4 h-4 shrink-0" />
                      <span>Asistencia confirmada</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-divider bg-cream-deep/65 text-espresso text-[0.8125rem] sm:text-sm uppercase tracking-[0.14em] font-sans font-medium">
                      <XCircle
                        aria-hidden="true"
                        className="w-4 h-4 shrink-0 text-mocha"
                      />
                      <span>Respuesta registrada · No podremos asistir</span>
                    </span>
                  )}

                  <div className="space-y-1.5">
                    <p className="font-display text-[1.625rem] sm:text-[1.875rem] text-espresso editorial-letterpress font-medium leading-snug">
                      {guest.nombreMostrar}
                    </p>
                    <p className="text-[0.8125rem] sm:text-sm uppercase tracking-[0.16em] text-mocha font-sans font-medium">
                      Clave: {guest.id_slug}
                    </p>
                  </div>

                  {optimisticView.estado === 'Confirmado' ? (
                    <div className="w-full max-w-md rounded-sm border border-divider bg-cream/70 p-5 text-left space-y-4">
                      <div className="flex items-center justify-between border-b border-divider/80 pb-3">
                        <span className="text-[0.8125rem] sm:text-sm uppercase tracking-[0.14em] text-mocha font-sans font-medium">
                          Pases confirmados
                        </span>
                        <span className="text-[0.9375rem] sm:text-base uppercase tracking-[0.1em] text-olive font-sans font-semibold tabular-nums">
                          {optimisticView.asistentesConfirmados} de{' '}
                          {guest.pasesAsignados}
                        </span>
                      </div>

                      {optimisticView.nombresAcompanantes.length > 0 && (
                        <div>
                          <p className="text-[0.8125rem] sm:text-sm uppercase tracking-[0.14em] text-mocha font-sans font-medium mb-2">
                            Asistentes registrados
                          </p>
                          <ul className="space-y-1.5">
                            {optimisticView.nombresAcompanantes.map(
                              (nombre, idx) => (
                                <li
                                  key={`${nombre}-${idx}`}
                                  className="font-sans text-base sm:text-[1.0625rem] text-espresso font-medium leading-relaxed"
                                >
                                  {nombre}
                                </li>
                              ),
                            )}
                          </ul>
                        </div>
                      )}

                      <div className="pt-2.5 border-t border-divider/70 text-base font-sans leading-relaxed">
                        <span className="block text-[0.8125rem] sm:text-sm uppercase tracking-[0.14em] text-mocha font-medium mb-1">
                          Restricciones dietéticas
                        </span>
                        <span className="text-espresso">
                          {optimisticView.restricciones.length > 0
                            ? optimisticView.restricciones
                            : 'Ninguna'}
                        </span>
                      </div>

                      {optimisticView.cancionSugerida.length > 0 && (
                        <div className="pt-2.5 border-t border-divider/70 text-base font-sans leading-relaxed">
                          <span className="block text-[0.8125rem] sm:text-sm uppercase tracking-[0.14em] text-mocha font-medium mb-1">
                            Canción sugerida
                          </span>
                          <span className="text-espresso">
                            {optimisticView.cancionSugerida}
                          </span>
                        </div>
                      )}

                      {optimisticView.correo.length > 0 && (
                        <div className="pt-2.5 border-t border-divider/70 text-base font-sans leading-relaxed">
                          <span className="block text-[0.8125rem] sm:text-sm uppercase tracking-[0.14em] text-mocha font-medium mb-1">
                            Correo de contacto
                          </span>
                          <span className="text-espresso break-words">
                            {optimisticView.correo}
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="max-w-md font-sans text-base sm:text-[1.0625rem] text-mocha tracking-normal leading-[1.7] text-pretty">
                      Lamentamos que no puedan acompañarnos en esta ocasión.
                      Agradecemos mucho habernos avisado para cuidar cada
                      detalle de la celebración.
                    </p>
                  )}

                  {/* Acciones Concierge Post-Confirmación (Calendario .ics por Tier y Pase Digital) */}
                  {optimisticView.estado === 'Confirmado' && (
                    <div
                      data-testid="rsvp-concierge-actions"
                      className="w-full max-w-md border-y border-divider/80 py-5 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8"
                    >
                      <button
                        type="button"
                        data-testid="download-ics-button"
                        onClick={handleDownloadIcs}
                        className="inline-flex items-center justify-center min-h-[44px] border-b border-espresso/55 pb-1 text-[0.9375rem] sm:text-base uppercase tracking-[0.1em] text-espresso hover:border-burgundy hover:text-burgundy transition-colors font-sans font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-burgundy"
                      >
                        Agregar a mi calendario (.ics)
                      </button>

                      <button
                        type="button"
                        data-testid="download-pass-button"
                        disabled={isGeneratingPass}
                        onClick={() => {
                          void handleDownloadDigitalPass();
                        }}
                        className="inline-flex items-center justify-center min-h-[44px] border-b border-olive/70 pb-1 text-[0.9375rem] sm:text-base uppercase tracking-[0.1em] text-olive hover:border-burgundy hover:text-burgundy transition-colors font-sans font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-olive disabled:opacity-60"
                      >
                        {isGeneratingPass
                          ? 'Generando pase…'
                          : 'Descargar pase digital'}
                      </button>
                    </div>
                  )}

                  {/* Despacho a WhatsApp estandarizado y edición */}
                  <div className="w-full max-w-md flex flex-col items-center gap-3 pt-1">
                    <a
                      href={optimisticView.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid="rsvp-whatsapp-link"
                      className="w-full inline-flex items-center justify-center px-6 py-3.5 min-h-[48px] rounded-sm bg-burgundy text-cream hover:bg-burgundy-hover transition-colors text-[0.9375rem] sm:text-base uppercase tracking-[0.12em] font-sans font-medium shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-burgundy"
                    >
                      Enviar confirmación por WhatsApp
                    </a>

                    {optimisticView.isSaving && (
                      <p className="text-[0.9375rem] uppercase tracking-[0.14em] text-mocha font-sans">
                        Guardando confirmación…
                      </p>
                    )}

                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => {
                        reset(buildDefaultFormValues(guest));
                        setIsEditing(true);
                      }}
                      className="inline-flex items-center gap-2 py-2 min-h-[44px] text-[0.9375rem] sm:text-base uppercase tracking-[0.12em] text-mocha hover:text-espresso transition-colors font-sans font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-burgundy rounded-sm disabled:opacity-50"
                    >
                      <PencilLine aria-hidden="true" className="w-4 h-4" />
                      <span>Modificar mi respuesta</span>
                    </button>
                  </div>
                </div>
              ) : (
                /* Rama 3: Formulario RSVP Blindado ("Cero Platos Fantasma") */
                <form
                  onSubmit={handleSubmit(onValidSubmit)}
                  noValidate
                  aria-label="Formulario de confirmación de asistencia"
                  className="space-y-7 text-left"
                >
                  {/* Encabezado de Cupo Estricto en Papelería Editorial */}
                  <div className="border-y border-divider py-4 text-center">
                    <p className="font-display text-[1.5rem] sm:text-[1.75rem] text-espresso editorial-letterpress font-normal leading-snug">
                      {guest.nombreMostrar}
                    </p>
                    <p
                      data-testid="rsvp-pass-allocation"
                      className="mt-2 inline-flex items-center justify-center gap-2 text-[0.9375rem] sm:text-base uppercase tracking-[0.12em] text-olive font-sans font-semibold"
                    >
                      <Users aria-hidden="true" className="w-4 h-4 shrink-0" />
                      <span>{passAllocationCopy}</span>
                    </p>
                  </div>

                  {/* Selección de Asistencia: Sí / No */}
                  <fieldset className="space-y-2.5">
                    <legend className="text-[0.8125rem] sm:text-sm uppercase tracking-[0.14em] text-espresso font-sans font-semibold mb-2">
                      ¿Nos acompañan en nuestra boda?
                    </legend>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label
                        className={`flex items-center gap-3 px-4 py-3.5 min-h-[48px] rounded-sm border cursor-pointer transition-colors ${
                          willAttend
                            ? 'border-olive bg-olive/[0.08] text-espresso'
                            : 'border-divider bg-card/85 text-mocha hover:border-espresso/40'
                        }`}
                      >
                        <input
                          type="radio"
                          name="attendanceChoice"
                          checked={willAttend}
                          onChange={() => handleAttendanceChoice(true)}
                          className="w-4 h-4 accent-olive focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive"
                        />
                        <span className="font-sans text-base font-medium tracking-normal">
                          Sí, asistiremos
                        </span>
                      </label>

                      <label
                        className={`flex items-center gap-3 px-4 py-3.5 min-h-[48px] rounded-sm border cursor-pointer transition-colors ${
                          !willAttend
                            ? 'border-espresso/60 bg-cream-deep/65 text-espresso'
                            : 'border-divider bg-card/85 text-mocha hover:border-espresso/40'
                        }`}
                      >
                        <input
                          type="radio"
                          name="attendanceChoice"
                          checked={!willAttend}
                          onChange={() => handleAttendanceChoice(false)}
                          className="w-4 h-4 accent-espresso focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
                        />
                        <span className="font-sans text-base font-medium tracking-normal">
                          No podremos asistir
                        </span>
                      </label>
                    </div>
                  </fieldset>

                  {/* Detalle Nominal (solo si confirma asistencia) */}
                  {willAttend && (
                    <>
                      {/* Selector de Número de Pases estrictamente acotado (1..guest.pasesAsignados) */}
                      {safeMaxPases > 1 &&
                        (safeMaxPases <= 5 ? (
                          <fieldset className="space-y-2.5">
                            <legend className="text-[0.8125rem] sm:text-sm uppercase tracking-[0.14em] text-espresso font-sans font-semibold mb-2">
                              ¿Cuántos pases utilizarán? (Máximo {safeMaxPases})
                            </legend>
                            <div className="flex flex-wrap gap-2.5">
                              {passOptions.map((count) => {
                                const selected = currentPassCount === count;
                                return (
                                  <label
                                    key={count}
                                    className={`flex-1 min-w-[92px] flex items-center justify-center gap-2 px-4 py-3 min-h-[48px] rounded-sm border cursor-pointer transition-colors ${
                                      selected
                                        ? 'border-burgundy bg-burgundy text-cream'
                                        : 'border-divider bg-card/85 text-espresso hover:border-espresso/40'
                                    }`}
                                  >
                                    <input
                                      type="radio"
                                      name="pasesSeleccionados"
                                      value={count}
                                      checked={selected}
                                      onChange={() =>
                                        handlePassCountChange(count)
                                      }
                                      className="sr-only"
                                    />
                                    <span className="font-display text-xl font-medium tabular-nums">
                                      {count}
                                    </span>
                                    <span className="text-sm uppercase tracking-[0.1em] font-sans font-medium">
                                      {count === 1 ? 'pase' : 'pases'}
                                    </span>
                                  </label>
                                );
                              })}
                            </div>
                          </fieldset>
                        ) : (
                          <div>
                            <label
                              htmlFor={passCountSelectId}
                              className="block text-[0.8125rem] sm:text-sm uppercase tracking-[0.14em] text-espresso font-sans font-semibold mb-1.5"
                            >
                              ¿Cuántos pases utilizarán? (Máximo {safeMaxPases})
                            </label>
                            <select
                              id={passCountSelectId}
                              name="pasesSeleccionados"
                              value={currentPassCount}
                              onChange={(event) =>
                                handlePassCountChange(
                                  Number(event.target.value),
                                )
                              }
                              className="w-full min-h-[48px] px-1 py-2.5 rounded-none border-0 border-b border-muted bg-transparent text-base text-espresso font-sans focus:border-burgundy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy"
                            >
                              {passOptions.map((count) => (
                                <option key={count} value={count}>
                                  {count} {count === 1 ? 'pase' : 'pases'}
                                </option>
                              ))}
                            </select>
                          </div>
                        ))}

                      {/* Lista Nominal Obligatoria ("Cero Platos Fantasma") */}
                      <div className="space-y-4">
                        <div>
                          <h3 className="text-[0.8125rem] sm:text-sm uppercase tracking-[0.14em] text-espresso font-sans font-semibold">
                            Nombre y apellido de cada asistente
                          </h3>
                          <p className="mt-1.5 font-sans text-[0.9375rem] sm:text-base text-mocha tracking-normal leading-[1.65]">
                            Cada pase debe estar asignado a una persona real
                            (nombre y apellido completos).
                          </p>
                        </div>

                        <div className="space-y-4">
                          {fields.map((field, index) => {
                            const fieldError =
                              errors.acompanantes?.[index]?.nombre;
                            const inputId = `rsvp-attendee-name-${index}`;
                            const errorId = `rsvp-attendee-error-${index}`;

                            return (
                              <div
                                key={field.id}
                                className="py-3 border-b border-divider/80"
                              >
                                <label
                                  htmlFor={inputId}
                                  className="block text-[0.8125rem] sm:text-sm uppercase tracking-[0.14em] text-espresso font-sans font-semibold mb-1"
                                >
                                  Asistente {index + 1} · Nombre y apellido{' '}
                                  <span
                                    aria-hidden="true"
                                    className="text-burgundy"
                                  >
                                    *
                                  </span>
                                </label>
                                <input
                                  id={inputId}
                                  type="text"
                                  autoComplete="name"
                                  enterKeyHint="next"
                                  placeholder="Ej. Mariana Martínez Vélez"
                                  aria-invalid={fieldError ? 'true' : 'false'}
                                  aria-describedby={
                                    fieldError ? errorId : undefined
                                  }
                                  {...register(`acompanantes.${index}.nombre`)}
                                  className={`w-full min-h-[48px] px-1 py-2.5 rounded-none border-0 border-b bg-transparent text-base text-espresso font-sans tracking-normal placeholder:text-muted focus:border-burgundy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy ${
                                    fieldError
                                      ? 'border-burgundy'
                                      : 'border-muted'
                                  }`}
                                />
                                {fieldError?.message && (
                                  <p
                                    id={errorId}
                                    data-testid={`attendee-error-${index}`}
                                    className="mt-2 font-sans text-[0.9375rem] text-burgundy font-medium leading-relaxed"
                                  >
                                    {fieldError.message}
                                  </p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Restricciones Dietéticas / Alergias */}
                      <div>
                        <label
                          htmlFor={dietaryFieldId}
                          className="block text-[0.8125rem] sm:text-sm uppercase tracking-[0.14em] text-espresso font-sans font-semibold mb-1.5"
                        >
                          Restricciones dietéticas o alergias (opcional)
                        </label>
                        <input
                          id={dietaryFieldId}
                          type="text"
                          maxLength={300}
                          placeholder="Ej. Vegetariano, sin gluten, alergia a mariscos"
                          aria-invalid={errors.restricciones ? 'true' : 'false'}
                          aria-describedby={
                            errors.restricciones ? dietaryErrorId : undefined
                          }
                          {...register('restricciones')}
                          className={`w-full min-h-[48px] px-1 py-2.5 rounded-none border-0 border-b bg-transparent text-base text-espresso font-sans tracking-normal placeholder:text-muted focus:border-burgundy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy ${
                            errors.restricciones
                              ? 'border-burgundy'
                              : 'border-muted'
                          }`}
                        />
                        {errors.restricciones?.message && (
                          <p
                            id={dietaryErrorId}
                            className="mt-2 font-sans text-[0.9375rem] text-burgundy font-medium leading-relaxed"
                          >
                            {errors.restricciones.message}
                          </p>
                        )}
                      </div>

                      {/* Canción Sugerida (Opcional — Playlist del DJ) */}
                      <div>
                        <label
                          htmlFor={songFieldId}
                          className="block text-[0.8125rem] sm:text-sm uppercase tracking-[0.14em] text-espresso font-sans font-semibold mb-1"
                        >
                          ¿Qué canción no puede faltar en la pista? (opcional)
                        </label>
                        <p
                          id={songHintId}
                          className="font-sans text-[0.9375rem] sm:text-base text-mocha tracking-normal leading-[1.6] mb-1.5"
                        >
                          Comparte tu tema favorito para la celebración.
                        </p>
                        <input
                          id={songFieldId}
                          type="text"
                          maxLength={140}
                          placeholder="Ej. Suavemente — Elvis Crespo"
                          aria-invalid={
                            errors.cancionSugerida ? 'true' : 'false'
                          }
                          aria-describedby={
                            errors.cancionSugerida
                              ? `${songHintId} ${songErrorId}`
                              : songHintId
                          }
                          {...register('cancionSugerida')}
                          className={`w-full min-h-[48px] px-1 py-2.5 rounded-none border-0 border-b bg-transparent text-base text-espresso font-sans tracking-normal placeholder:text-muted focus:border-burgundy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy ${
                            errors.cancionSugerida
                              ? 'border-burgundy'
                              : 'border-muted'
                          }`}
                        />
                        {errors.cancionSugerida?.message && (
                          <p
                            id={songErrorId}
                            className="mt-2 font-sans text-[0.9375rem] text-burgundy font-medium leading-relaxed"
                          >
                            {errors.cancionSugerida.message}
                          </p>
                        )}
                      </div>

                      {/* Correo Electrónico (Opcional — Exclusivo para «Sí asisto») */}
                      <div>
                        <label
                          htmlFor={emailFieldId}
                          className="block text-[0.8125rem] sm:text-sm uppercase tracking-[0.14em] text-espresso font-sans font-semibold mb-1"
                        >
                          Correo electrónico (opcional)
                        </label>
                        <p
                          id={emailHintId}
                          className="font-sans text-[0.9375rem] sm:text-base text-mocha tracking-normal leading-[1.6] mb-1.5"
                        >
                          Para enviarte tu confirmación y recordatorios.
                        </p>
                        <input
                          id={emailFieldId}
                          type="email"
                          autoComplete="email"
                          inputMode="email"
                          autoCorrect="off"
                          autoCapitalize="none"
                          spellCheck={false}
                          enterKeyHint="done"
                          maxLength={120}
                          placeholder="Ej. nombre@correo.com"
                          aria-invalid={errors.correo ? 'true' : 'false'}
                          aria-describedby={
                            errors.correo
                              ? `${emailHintId} ${emailErrorId}`
                              : emailHintId
                          }
                          {...register('correo')}
                          className={`w-full min-h-[48px] px-1 py-2.5 rounded-none border-0 border-b bg-transparent text-base text-espresso font-sans tracking-normal placeholder:text-muted focus:border-burgundy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy ${
                            errors.correo ? 'border-burgundy' : 'border-muted'
                          }`}
                        />
                        {errors.correo?.message && (
                          <p
                            id={emailErrorId}
                            data-testid="rsvp-email-error"
                            className="mt-2 font-sans text-[0.9375rem] text-burgundy font-medium leading-relaxed"
                          >
                            {errors.correo.message}
                          </p>
                        )}
                      </div>
                    </>
                  )}

                  {/* Botón Principal de Envío (Deep Burgundy #4F141C) */}
                  <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                    <button
                      type="submit"
                      disabled={isPending}
                      data-testid="rsvp-submit-button"
                      className="w-full inline-flex items-center justify-center px-6 py-3.5 min-h-[48px] rounded-sm bg-burgundy text-cream hover:bg-burgundy-hover transition-colors text-[0.9375rem] sm:text-base uppercase tracking-[0.12em] font-sans font-medium shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-burgundy disabled:opacity-65 disabled:cursor-wait"
                    >
                      <span>
                        {isPending
                          ? 'Confirmando…'
                          : willAttend
                            ? 'Confirmar asistencia'
                            : 'Enviar respuesta'}
                      </span>
                    </button>

                    {isEditing && guest.estado !== 'Pendiente' && (
                      <button
                        type="button"
                        onClick={() => setIsEditing(false)}
                        className="w-full sm:w-auto shrink-0 px-5 py-3.5 min-h-[48px] rounded-sm border border-divider bg-cream/70 text-mocha hover:text-espresso transition-colors text-[0.9375rem] uppercase tracking-[0.12em] font-sans font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </form>
              )}
            </>
          )}
        </EditorialSurface>
      </motion.div>
    </EditorialSurface>
  );
};
