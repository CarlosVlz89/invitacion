import { EVENT_DETAILS } from '../config/eventDetails';
import { Guest, RsvpResponseEstado } from '../types/rsvp';
import { sanitizeMultilineText, sanitizeText } from '../utils/sanitize';

export interface RsvpWhatsAppPayload {
  readonly estado: RsvpResponseEstado;
  readonly asistentesConfirmados: number;
  readonly nombresAcompanantes: readonly string[];
  readonly restricciones?: string;
  readonly cancionSugerida?: string;
}

function getWhatsAppBaseUrl(): string {
  const digitsOnlyPhone = EVENT_DETAILS.whatsapp.contactPhone.replace(/\D/g, '');
  return `https://wa.me/${digitsOnlyPhone}`;
}

export function buildRsvpWhatsAppUrl(
  guest: Guest,
  payload: RsvpWhatsAppPayload,
): string {
  const baseUrl = getWhatsAppBaseUrl();

  if (payload.estado === 'Declinado') {
    const lines: string[] = [
      '¡Hola Montserrat y Gerardo! Lamentablemente no podremos acompañarlos en su boda:',
      `Invitado: ${guest.nombreMostrar}`,
      'Estatus: No podremos asistir',
      `Clave: ${guest.id_slug}`,
    ];

    return `${baseUrl}?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  const attendeeNames = payload.nombresAcompanantes
    .map((name) => sanitizeText(name, 100))
    .filter((name) => name.length > 0)
    .join(', ');

  const cleanDietary = sanitizeMultilineText(payload.restricciones ?? '', 300);
  const dietaryText = cleanDietary.length > 0 ? cleanDietary : 'Ninguna';

  const cleanSong = sanitizeText(payload.cancionSugerida ?? '', 140);

  const lines: string[] = [
    '¡Hola Montserrat y Gerardo! Confirmo con mucho gusto nuestra asistencia a su boda:',
    `Invitado: ${guest.nombreMostrar}`,
    `Pases confirmados: ${payload.asistentesConfirmados} de ${guest.pasesAsignados}`,
    `Asistentes: ${attendeeNames}`,
    `Restricciones dietéticas: ${dietaryText}`,
  ];

  if (cleanSong.length > 0) {
    lines.push(`Canción sugerida: ${cleanSong}`);
  }

  // Aislamiento estricto: jamás mencionar Viernes 16 ni Ceremonia Civil a invitados Tier B
  if (guest.tier === 'A') {
    lines.push('Invitación: Fin de semana de celebración (16 y 17 de Julio)');
  }

  lines.push(`Clave: ${guest.id_slug}`);

  return `${baseUrl}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildParticipationWhatsAppUrl(guest: Guest): string {
  const baseUrl = getWhatsAppBaseUrl();
  const cleanName = sanitizeText(guest.nombreMostrar, 120);

  const message =
    cleanName.length > 0
      ? `¡Hola Montserrat y Gerardo! Les escribe ${cleanName}. Recibimos con mucho cariño su participación de boda y les deseamos toda la felicidad del mundo en esta nueva etapa juntos.`
      : '¡Hola Montserrat y Gerardo! Recibimos con mucho cariño su participación de boda y les deseamos toda la felicidad del mundo en esta nueva etapa juntos.';

  return `${baseUrl}?text=${encodeURIComponent(message)}`;
}

export function buildGuestHelpWhatsAppUrl(nombreSolicitante?: string): string {
  const baseUrl = getWhatsAppBaseUrl();
  const cleanName = sanitizeText(nombreSolicitante ?? '', 100);

  const message =
    cleanName.length > 0
      ? `¡Hola Montserrat y Gerardo! Soy ${cleanName} y me encantaría recibir mi enlace personalizado para confirmar asistencia a su boda.`
      : '¡Hola Montserrat y Gerardo! Me encantaría recibir mi enlace personalizado para confirmar asistencia a su boda.';

  return `${baseUrl}?text=${encodeURIComponent(message)}`;
}
