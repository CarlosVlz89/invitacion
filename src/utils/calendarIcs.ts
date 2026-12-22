import { EVENT_DETAILS } from '../config/eventDetails';
import { TierType } from '../types/rsvp';

const TIMEZONE_ID = 'America/Mexico_City';
const CALENDAR_FILENAME = 'Boda-Montserrat-y-Gerardo.ics';

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

function formatUtcTimestamp(date: Date): string {
  const pad = (num: number) => String(num).padStart(2, '0');
  return (
    `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}` +
    `T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`
  );
}

interface CalendarEventSpec {
  readonly uid: string;
  readonly summary: string;
  readonly dtStartLocal: string;
  readonly dtEndLocal: string;
  readonly location: string;
  readonly description: string;
}

function buildVEventBlock(spec: CalendarEventSpec, dtStampUtc: string): string {
  return [
    'BEGIN:VEVENT',
    `UID:${spec.uid}`,
    `DTSTAMP:${dtStampUtc}`,
    `DTSTART;TZID=${TIMEZONE_ID}:${spec.dtStartLocal}`,
    `DTEND;TZID=${TIMEZONE_ID}:${spec.dtEndLocal}`,
    `SUMMARY:${escapeIcsText(spec.summary)}`,
    `LOCATION:${escapeIcsText(spec.location)}`,
    `DESCRIPTION:${escapeIcsText(spec.description)}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
  ].join('\r\n');
}

/**
 * Construye el contenido RFC 5545 (.ics) respetando estrictamente el aislamiento Tier A vs Tier B.
 * - Tier A: 2 eventos (Viernes 16 Ceremonia civil e Icebreaker + Sábado 17 Boda — Montserrat & Gerardo).
 * - Tier B: 1 único evento (Sábado 17 Boda — Montserrat & Gerardo), cero menciones al Viernes 16.
 */
export function buildWeddingCalendarIcs(tier: TierType): string {
  const dtStampUtc = formatUtcTimestamp(new Date());
  const fullLocation = `${EVENT_DETAILS.venue.name}, ${EVENT_DETAILS.venue.address}`;

  const events: CalendarEventSpec[] = [];

  if (tier === 'A') {
    events.push({
      uid: 'boda-montse-gerardo-2027-civil@montseygerardo.mx',
      summary: 'Ceremonia civil e Icebreaker — Montserrat & Gerardo',
      dtStartLocal: '20270716T180000',
      dtEndLocal: '20270716T220000',
      location: fullLocation,
      description: `Ceremonia civil 6:00 p. m. · Icebreaker 7:00 p. m.: Un momento para convivir, brindar y disfrutar juntos antes del gran día en ${EVENT_DETAILS.venue.name}. Mapa: ${EVENT_DETAILS.venue.mapsUrl}`,
    });
  }

  events.push({
    uid: 'boda-montse-gerardo-2027-sabado@montseygerardo.mx',
    summary: 'Boda — Montserrat & Gerardo',
    dtStartLocal: '20270717T133000',
    dtEndLocal: '20270717T235900',
    location: fullLocation,
    description: `Cita de invitados 13:30 hrs · Ceremonia Religiosa 14:00 hrs en ${EVENT_DETAILS.venue.name}. Mapa: ${EVENT_DETAILS.venue.mapsUrl}`,
  });

  const vtimezoneBlock = [
    'BEGIN:VTIMEZONE',
    `TZID:${TIMEZONE_ID}`,
    'X-LIC-LOCATION:America/Mexico_City',
    'BEGIN:STANDARD',
    'TZOFFSETFROM:-0600',
    'TZOFFSETTO:-0600',
    'TZNAME:CST',
    'DTSTART:19700101T000000',
    'END:STANDARD',
    'END:VTIMEZONE',
  ].join('\r\n');

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Montserrat y Gerardo//Invitacion Boda 2027//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Boda Montserrat & Gerardo',
    `X-WR-TIMEZONE:${TIMEZONE_ID}`,
    vtimezoneBlock,
    ...events.map((event) => buildVEventBlock(event, dtStampUtc)),
    'END:VCALENDAR',
    '',
  ];

  return lines.join('\r\n');
}

export function downloadWeddingCalendarIcs(tier: TierType): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }

  const icsContent = buildWeddingCalendarIcs(tier);
  const blob = new Blob([icsContent], {
    type: 'text/calendar;charset=utf-8',
  });
  const blobUrl = window.URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = CALENDAR_FILENAME;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.setTimeout(() => {
    window.URL.revokeObjectURL(blobUrl);
  }, 1500);
}
