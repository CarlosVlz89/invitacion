import { Guest } from '../types/rsvp';

/**
 * DATOS DE RESPALDO EXCLUSIVAMENTE PARA DESARROLLO LOCAL (`import.meta.env.DEV`)
 * cuando las variables `VITE_FIREBASE_*` no están configuradas en `.env.local`.
 * En producción toda resolución proviene de Cloud Firestore (`invitados/{id_slug}`).
 */
export const GENERIC_GUEST_SLUG = 'invitado-general';

export const mockGuests: Record<string, Guest> = {
  'carlos-fernando-martinez': {
    id_slug: 'carlos-fernando-martinez',
    nombreMostrar: 'Carlos Fernando Martínez',
    categoria: 'Familia',
    tier: 'A',
    tipoInvitacion: 'invitacion',
    pasesAsignados: 2,
    notaPersonal:
      'Gracias por acompañarnos siempre con tanto cariño y ser parte esencial de cada capítulo de nuestra historia. Qué alegría compartir contigo este fin de semana tan especial.',
    telefono: '+525500000001',
    correo: '',
    estado: 'Pendiente',
    asistentesConfirmados: 0,
    nombresAcompanantes: [],
    restricciones: '',
    cancionSugerida: '',
    fechaRespuesta: null,
  },
  'invitado-b': {
    id_slug: 'invitado-b',
    nombreMostrar: 'Lic. Roberto Morales y Acompañante',
    categoria: 'Amigos',
    tier: 'B',
    tipoInvitacion: 'invitacion',
    pasesAsignados: 2,
    telefono: '+525500000002',
    correo: '',
    estado: 'Pendiente',
    asistentesConfirmados: 0,
    nombresAcompanantes: [],
    restricciones: '',
    cancionSugerida: '',
    fechaRespuesta: null,
  },
  'maria-lilia-velez': {
    id_slug: 'maria-lilia-velez',
    nombreMostrar: 'Tía María Lilia Vélez y Familia',
    categoria: 'Participación',
    tier: 'B',
    tipoInvitacion: 'participacion',
    pasesAsignados: 0,
    notaPersonal:
      'Con inmenso cariño queremos compartir con ustedes la dicha de nuestra unión. Aunque no puedan acompañarnos físicamente, su amor y bendición estarán siempre presentes en nuestro corazón.',
    telefono: '+525500000003',
    correo: '',
    estado: 'Participación',
    asistentesConfirmados: 0,
    nombresAcompanantes: [],
    restricciones: '',
    cancionSugerida: '',
    fechaRespuesta: null,
  },
};

/**
 * Invitado genérico predeterminado (Tier B estricto para garantizar
 * cero fugas de información en URLs sin ?guest=ID o con slug desconocido).
 */
export const DEFAULT_GENERIC_GUEST: Guest = {
  id_slug: GENERIC_GUEST_SLUG,
  nombreMostrar: 'Nuestros Queridos Invitados',
  categoria: 'Amigos',
  tier: 'B',
  tipoInvitacion: 'invitacion',
  pasesAsignados: 2,
  estado: 'Pendiente',
  asistentesConfirmados: 0,
  nombresAcompanantes: [],
  restricciones: '',
  cancionSugerida: '',
  fechaRespuesta: null,
};
