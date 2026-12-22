import { z } from 'zod';
import {
  normalizeForComparison,
  sanitizeMultilineText,
  sanitizeText,
} from '../utils/sanitize';

export type TierType = 'A' | 'B';
export type GuestCategoria = 'Familia' | 'Amigos' | 'Participación';
export type TipoInvitacion = 'invitacion' | 'participacion';
export type GuestEstado =
  | 'Pendiente'
  | 'Confirmado'
  | 'Declinado'
  | 'Participación';
export type RsvpResponseEstado = 'Confirmado' | 'Declinado';

/**
 * Contrato 1:1 con la colección Cloud Firestore `invitados` (ID de documento = `id_slug`)
 * y el Google Sheet maestro de Montserrat & Gerardo.
 */
export interface Guest {
  readonly id_slug: string;
  readonly nombreMostrar: string;
  readonly categoria: GuestCategoria;
  readonly tier: TierType;
  readonly tipoInvitacion: TipoInvitacion;
  readonly pasesAsignados: number;
  readonly notaPersonal?: string;
  readonly telefono?: string;
  readonly correo?: string;
  readonly estado: GuestEstado;
  readonly asistentesConfirmados: number;
  readonly nombresAcompanantes: readonly string[];
  readonly restricciones: string;
  readonly cancionSugerida: string;
  readonly fechaRespuesta: string | null;
}

/**
 * Subconjunto estricto de los 7 campos permitidos en `firestore.rules`
 * para mutaciones desde el cliente web (Soberanía de Datos).
 */
export interface RsvpFirestoreUpdate {
  readonly estado: RsvpResponseEstado;
  readonly asistentesConfirmados: number;
  readonly nombresAcompanantes: string[];
  readonly restricciones: string;
  readonly cancionSugerida: string;
  readonly correo: string;
  readonly fechaRespuesta: string;
}

export interface RsvpSubmissionInput {
  readonly estado: RsvpResponseEstado;
  readonly asistentesConfirmados: number;
  readonly nombresAcompanantes: readonly string[];
  readonly correo?: string;
  readonly restricciones?: string;
  readonly cancionSugerida?: string;
}

const FORBIDDEN_GENERIC_PHRASES: readonly string[] = [
  'acompanante',
  'invitado',
  'invitada',
  'persona',
  'huesped',
  'asistente',
  'guest',
  'plus one',
  'plusone',
  'pareja',
  'familia',
  'amigo',
  'amiga',
  'n/a',
  'na',
  'ninguno',
  'ninguna',
  'sin nombre',
  'pendiente',
  'por confirmar',
  'test',
  'prueba',
  'usuario',
  'anonimo',
  'desconocido',
  'xxx',
  'asdf',
  'qwerty',
];

const FORBIDDEN_GENERIC_TOKENS = new Set<string>([
  'acompanante',
  'acompanantes',
  'invitado',
  'invitada',
  'invitados',
  'persona',
  'personas',
  'guest',
  'guests',
  'test',
  'prueba',
  'na',
  'ninguno',
  'ninguna',
  'pendiente',
  'anonimo',
  'desconocido',
  'xxx',
  'asdf',
  'qwerty',
]);

const ALPHABETIC_WORD_REGEX = /^\p{L}+(?:['’-]\p{L}+)*$/u;
const HAS_DIGIT_REGEX = /\d/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export interface NominalValidationResult {
  readonly valid: boolean;
  readonly reason?: string;
}

export function validateRealFullName(rawName: string): NominalValidationResult {
  const cleaned = sanitizeText(rawName, 100);
  if (cleaned.length === 0) {
    return {
      valid: false,
      reason: 'Ingresa nombre y apellido completos.',
    };
  }

  if (HAS_DIGIT_REGEX.test(cleaned)) {
    return {
      valid: false,
      reason:
        'Ingresa un nombre y apellido reales, sin números ni textos genéricos.',
    };
  }

  const normalized = normalizeForComparison(cleaned);
  for (const phrase of FORBIDDEN_GENERIC_PHRASES) {
    if (
      normalized === phrase ||
      normalized.startsWith(`${phrase} `) ||
      normalized.endsWith(` ${phrase}`)
    ) {
      return {
        valid: false,
        reason:
          'Por favor escribe el nombre y apellido reales (no se permiten nombres genéricos como "Acompañante").',
      };
    }
  }

  const rawWords = cleaned.split(' ').filter((word) => word.length > 0);
  if (rawWords.length < 2) {
    return {
      valid: false,
      reason: 'Incluye nombre y apellido completos (mínimo 2 palabras).',
    };
  }

  const normalizedWords = normalized
    .split(' ')
    .filter((word) => word.length > 0);
  for (const token of normalizedWords) {
    if (FORBIDDEN_GENERIC_TOKENS.has(token)) {
      return {
        valid: false,
        reason:
          'Por favor escribe el nombre y apellido reales (evita textos genéricos como "Acompañante" o "Invitado").',
      };
    }
  }

  const validSubstantiveWords = rawWords.filter(
    (word) =>
      ALPHABETIC_WORD_REGEX.test(word) &&
      word.replace(/['’-]/g, '').length >= 2,
  );

  if (validSubstantiveWords.length < 2) {
    return {
      valid: false,
      reason:
        'Cada asistente debe tener al menos nombre y apellido de 2 letras o más.',
    };
  }

  return { valid: true };
}

function validateOptionalEmail(rawEmail: string | undefined): boolean {
  const cleaned = sanitizeText(rawEmail ?? '');
  if (cleaned.length === 0) return true;
  return cleaned.length <= 120 && EMAIL_REGEX.test(cleaned);
}

/**
 * Esquema Zod para validar el payload RSVP antes de escribir en Firestore.
 */
export function createRsvpResponseSchema(pasesAsignados: number) {
  const safeMaxPases = Math.max(1, Math.floor(pasesAsignados));

  return z
    .object({
      estado: z.enum(['Confirmado', 'Declinado']),
      asistentesConfirmados: z.number().int().min(0).max(safeMaxPases),
      nombresAcompanantes: z.array(z.string()).max(safeMaxPases),
      correo: z.string().optional(),
      restricciones: z
        .string()
        .optional()
        .refine(
          (val) => sanitizeMultilineText(val ?? '').length <= 300,
          'Máximo 300 caracteres en restricciones dietéticas.',
        ),
      cancionSugerida: z
        .string()
        .optional()
        .refine(
          (val) => sanitizeText(val ?? '').length <= 140,
          'Máximo 140 caracteres en tu canción sugerida.',
        ),
    })
    .superRefine((data, ctx) => {
      if (data.estado === 'Declinado') {
        if (data.asistentesConfirmados !== 0) {
          ctx.addIssue({
            code: 'custom',
            path: ['asistentesConfirmados'],
            message: 'Si declinas la asistencia, el número de asistentes debe ser 0.',
          });
        }
        if (data.nombresAcompanantes.length > 0) {
          ctx.addIssue({
            code: 'custom',
            path: ['nombresAcompanantes'],
            message: 'No se deben incluir asistentes cuando se declina.',
          });
        }
        return;
      }

      if (
        data.asistentesConfirmados < 1 ||
        data.asistentesConfirmados > safeMaxPases
      ) {
        ctx.addIssue({
          code: 'custom',
          path: ['asistentesConfirmados'],
          message: `Selecciona entre 1 y ${safeMaxPases} ${
            safeMaxPases === 1 ? 'pase' : 'pases'
          }.`,
        });
      }

      if (data.nombresAcompanantes.length !== data.asistentesConfirmados) {
        ctx.addIssue({
          code: 'custom',
          path: ['nombresAcompanantes'],
          message: 'Registra el nombre y apellido de cada pase confirmado.',
        });
      }

      data.nombresAcompanantes.forEach((rawName, index) => {
        const result = validateRealFullName(rawName);
        if (!result.valid) {
          ctx.addIssue({
            code: 'custom',
            path: ['nombresAcompanantes', index],
            message: result.reason ?? 'Ingresa nombre y apellido completos.',
          });
        }
      });

      const cleanedEmail = sanitizeText(data.correo ?? '');
      if (cleanedEmail.length > 120) {
        ctx.addIssue({
          code: 'custom',
          path: ['correo'],
          message: 'El correo electrónico no puede exceder 120 caracteres.',
        });
      } else if (!validateOptionalEmail(cleanedEmail)) {
        ctx.addIssue({
          code: 'custom',
          path: ['correo'],
          message:
            'Por favor ingresa un correo electrónico válido (ej. nombre@correo.com).',
        });
      }
    });
}

const attendeeFormItemSchema = z.object({
  nombre: z.string(),
});

/**
 * Esquema Zod para React Hook Form (usa `useFieldArray` con objetos `{ nombre }`).
 */
export function createRsvpSchema(pasesAsignados: number) {
  const safeMaxPases = Math.max(1, Math.floor(pasesAsignados));

  return z
    .object({
      estado: z.enum(['Confirmado', 'Declinado']),
      asistentesConfirmados: z.number().int().min(0).max(safeMaxPases),
      acompanantes: z.array(attendeeFormItemSchema),
      correo: z.string().optional(),
      restricciones: z
        .string()
        .optional()
        .refine(
          (val) => sanitizeMultilineText(val ?? '').length <= 300,
          'Máximo 300 caracteres en restricciones dietéticas.',
        ),
      cancionSugerida: z
        .string()
        .optional()
        .refine(
          (val) => sanitizeText(val ?? '').length <= 140,
          'Máximo 140 caracteres en tu canción sugerida.',
        ),
    })
    .superRefine((data, ctx) => {
      if (data.estado === 'Declinado') {
        return;
      }

      if (data.acompanantes.length < 1) {
        ctx.addIssue({
          code: 'custom',
          path: ['acompanantes'],
          message: 'Debes registrar al menos 1 asistente con nombre y apellido.',
        });
        return;
      }

      if (data.acompanantes.length > safeMaxPases) {
        ctx.addIssue({
          code: 'custom',
          path: ['acompanantes'],
          message: `El máximo permitido para tu invitación es de ${safeMaxPases} ${
            safeMaxPases === 1 ? 'pase' : 'pases'
          }.`,
        });
      }

      data.acompanantes.forEach((attendee, index) => {
        const result = validateRealFullName(attendee.nombre);
        if (!result.valid) {
          ctx.addIssue({
            code: 'custom',
            path: ['acompanantes', index, 'nombre'],
            message: result.reason ?? 'Ingresa nombre y apellido completos.',
          });
        }
      });

      const cleanedEmail = sanitizeText(data.correo ?? '');
      if (cleanedEmail.length > 120) {
        ctx.addIssue({
          code: 'custom',
          path: ['correo'],
          message: 'El correo electrónico no puede exceder 120 caracteres.',
        });
      } else if (!validateOptionalEmail(cleanedEmail)) {
        ctx.addIssue({
          code: 'custom',
          path: ['correo'],
          message:
            'Por favor ingresa un correo electrónico válido (ej. nombre@correo.com).',
        });
      }
    });
}

export type RsvpSchema = ReturnType<typeof createRsvpSchema>;
export type RsvpFormValues = z.infer<RsvpSchema>;
export type RsvpResponseSchema = ReturnType<typeof createRsvpResponseSchema>;
