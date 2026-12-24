import { EVENT_DETAILS } from '../config/eventDetails';
import { Guest } from '../types/rsvp';

const PASS_WIDTH = 1080;
const PASS_HEIGHT = 1500;
const PASS_FILENAME = 'Pase-Boda-Montserrat-y-Gerardo.png';

export interface DigitalPassOverrides {
  readonly asistentesConfirmados?: number;
  readonly nombresAcompanantes?: readonly string[];
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.trim().split(/\s+/).filter((word) => word.length > 0);
  if (words.length === 0) return [];

  const lines: string[] = [];
  let currentLine = words[0];

  for (let i = 1; i < words.length; i += 1) {
    const candidate = `${currentLine} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      currentLine = candidate;
    } else {
      lines.push(currentLine);
      currentLine = words[i];
      if (lines.length === maxLines - 1) {
        const remaining = words.slice(i).join(' ');
        lines.push(remaining);
        return lines;
      }
    }
  }

  lines.push(currentLine);
  return lines.slice(0, maxLines);
}

function drawTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  y: number,
  letterSpacing: number,
): void {
  const chars = Array.from(text);
  if (chars.length === 0) return;

  let totalWidth = 0;
  for (let i = 0; i < chars.length; i += 1) {
    totalWidth += ctx.measureText(chars[i]).width;
    if (i < chars.length - 1) {
      totalWidth += letterSpacing;
    }
  }

  let cursorX = centerX - totalWidth / 2;
  const previousAlign = ctx.textAlign;
  ctx.textAlign = 'left';

  for (let i = 0; i < chars.length; i += 1) {
    ctx.fillText(chars[i], cursorX, y);
    cursorX += ctx.measureText(chars[i]).width + letterSpacing;
  }

  ctx.textAlign = previousAlign;
}

function drawSubtleCottonGrain(ctx: CanvasRenderingContext2D): void {
  // Grano táctil determinista sobre Warm Cream (#F2ECE1) sin dependencias externas
  let seed = 20270717;
  const nextRand = (): number => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 0; i < 4200; i += 1) {
    const x = nextRand() * PASS_WIDTH;
    const y = nextRand() * PASS_HEIGHT;
    const radius = 0.6 + nextRand() * 1.1;
    const isLight = nextRand() > 0.55;
    ctx.fillStyle = isLight
      ? 'rgba(255, 252, 246, 0.24)'
      : 'rgba(92, 77, 68, 0.045)';
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

async function waitForFontsSafe(): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) {
    return;
  }

  try {
    await Promise.race([
      document.fonts.ready,
      new Promise<void>((resolve) => {
        window.setTimeout(resolve, 900);
      }),
    ]);
  } catch {
    // Continuar con fuentes disponibles
  }
}

/**
 * Genera y descarga el Pase Digital Editorial en PNG (1080×1500 px) usando HTML5 Canvas puro,
 * respetando estrictamente el aislamiento Tier A vs Tier B.
 */
export async function downloadWeddingDigitalPass(
  guest: Guest,
  overrides?: DigitalPassOverrides,
): Promise<boolean> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }

  await waitForFontsSafe();

  const canvas = document.createElement('canvas');
  canvas.width = PASS_WIDTH;
  canvas.height = PASS_HEIGHT;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return false;
  }

  const centerX = PASS_WIDTH / 2;

  // 1. Fondo papel algodón crema cálido (#F2ECE1) + grano sutil
  ctx.fillStyle = '#F2ECE1';
  ctx.fillRect(0, 0, PASS_WIDTH, PASS_HEIGHT);

  const softVignette = ctx.createRadialGradient(
    centerX,
    PASS_HEIGHT * 0.45,
    120,
    centerX,
    PASS_HEIGHT * 0.5,
    PASS_HEIGHT * 0.68,
  );
  softVignette.addColorStop(0, 'rgba(250, 247, 241, 0.35)');
  softVignette.addColorStop(1, 'rgba(216, 206, 188, 0.28)');
  ctx.fillStyle = softVignette;
  ctx.fillRect(0, 0, PASS_WIDTH, PASS_HEIGHT);

  drawSubtleCottonGrain(ctx);

  // 2. Doble filete fino interior editorial (#CBBFA9)
  ctx.strokeStyle = '#CBBFA9';
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, PASS_WIDTH - 96, PASS_HEIGHT - 96);

  ctx.strokeStyle = 'rgba(203, 191, 169, 0.65)';
  ctx.lineWidth = 1.25;
  ctx.strokeRect(66, 66, PASS_WIDTH - 132, PASS_HEIGHT - 132);

  // 3. Medallón circular Deep Burgundy (#4F141C) con monograma M & G en oro viejo (#E6D2A2)
  const sealY = 200;
  const sealRadius = 74;

  ctx.save();
  ctx.shadowColor = 'rgba(45, 35, 30, 0.22)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  const sealGrad = ctx.createRadialGradient(
    centerX - 18,
    sealY - 18,
    12,
    centerX,
    sealY,
    sealRadius,
  );
  sealGrad.addColorStop(0, '#641B25');
  sealGrad.addColorStop(0.58, '#4F141C');
  sealGrad.addColorStop(1, '#3A0C13');
  ctx.fillStyle = sealGrad;
  ctx.beginPath();
  ctx.arc(centerX, sealY, sealRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(230, 210, 162, 0.65)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(centerX, sealY, sealRadius - 10, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(230, 210, 162, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(centerX, sealY, sealRadius - 17, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#E6D2A2';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '500 34px "Cormorant Garamond", "Playfair Display", Georgia, serif';
  drawTrackedText(ctx, 'M & G', centerX, sealY + 2, 3);

  // 4. Nombres Montserrat & Gerardo en caligrafía (ampersand en Cormorant Garamond cursiva)
  const scriptFont = '400 108px "Pinyon Script", "Cormorant Garamond", cursive';
  const ampersandFont =
    'italic 400 84px "Cormorant Garamond", "Playfair Display", Georgia, serif';
  const leftName = 'Montserrat ';
  const ampersand = '&';
  const rightName = ' Gerardo';
  const ampersandMarginX = 10;

  ctx.fillStyle = '#2D231E';
  ctx.textBaseline = 'alphabetic';

  ctx.font = scriptFont;
  const leftWidth = ctx.measureText(leftName).width;
  const rightWidth = ctx.measureText(rightName).width;

  ctx.font = ampersandFont;
  const ampersandWidth = ctx.measureText(ampersand).width;

  const totalCoupleWidth =
    leftWidth + ampersandMarginX + ampersandWidth + ampersandMarginX + rightWidth;
  let coupleCursorX = centerX - totalCoupleWidth / 2;

  ctx.textAlign = 'left';
  ctx.font = scriptFont;
  ctx.fillText(leftName, coupleCursorX, 404);
  coupleCursorX += leftWidth + ampersandMarginX;

  ctx.font = ampersandFont;
  ctx.fillText(ampersand, coupleCursorX, 404);
  coupleCursorX += ampersandWidth + ampersandMarginX;

  ctx.font = scriptFont;
  ctx.fillText(rightName, coupleCursorX, 404);
  ctx.textAlign = 'center';

  // Filete vertical fino
  ctx.fillStyle = '#CBBFA9';
  ctx.fillRect(centerX - 0.75, 442, 1.5, 58);

  // 5. Etiqueta "PASE DE INVITADO"
  ctx.fillStyle = '#3C4224';
  ctx.font = '600 26px "Plus Jakarta Sans", Inter, sans-serif';
  drawTrackedText(ctx, 'PASE DE INVITADO', centerX, 558, 6);

  // 6. Nombre del invitado / familia
  ctx.fillStyle = '#2D231E';
  ctx.font = '500 58px "Cormorant Garamond", "Playfair Display", Georgia, serif';
  const guestNameLines = wrapCanvasText(
    ctx,
    guest.nombreMostrar,
    PASS_WIDTH - 200,
    2,
  );
  let cursorY = 638;
  guestNameLines.forEach((line) => {
    ctx.fillText(line, centerX, cursorY);
    cursorY += 68;
  });

  // 7. Cantidad confirmada
  const confirmedCount = Math.max(
    1,
    overrides?.asistentesConfirmados ??
      (guest.asistentesConfirmados > 0
        ? guest.asistentesConfirmados
        : guest.pasesAsignados),
  );
  const confirmedCopy =
    confirmedCount === 1
      ? '1 Pase Confirmado'
      : `${confirmedCount} Pases Confirmados`;

  cursorY += 16;
  ctx.fillStyle = '#4F141C';
  ctx.font = '600 28px "Plus Jakarta Sans", Inter, sans-serif';
  drawTrackedText(ctx, confirmedCopy.toUpperCase(), centerX, cursorY, 4);

  // 8. Nombres de acompañantes / asistentes confirmados (si existen)
  const attendees = (
    overrides?.nombresAcompanantes ?? guest.nombresAcompanantes
  )
    .map((name) => name.trim())
    .filter((name) => name.length > 0);

  cursorY += 44;
  if (attendees.length > 0) {
    ctx.fillStyle = '#CBBFA9';
    ctx.fillRect(centerX - 110, cursorY, 220, 1.5);
    cursorY += 50;

    ctx.fillStyle = '#4A3D35';
    ctx.font = '600 22px "Plus Jakarta Sans", Inter, sans-serif';
    drawTrackedText(ctx, 'ASISTENTES', centerX, cursorY, 5);
    cursorY += 46;

    ctx.fillStyle = '#2D231E';
    ctx.font = '500 38px "Cormorant Garamond", "Playfair Display", Georgia, serif';
    const maxVisibleAttendees = attendees.slice(0, 6);
    maxVisibleAttendees.forEach((personName) => {
      const wrapped = wrapCanvasText(ctx, personName, PASS_WIDTH - 240, 1);
      if (wrapped[0]) {
        ctx.fillText(wrapped[0], centerX, cursorY);
        cursorY += 46;
      }
    });
  }

  // 9. Bloque inferior de Fecha (aislado estrictamente por Tier) y Recinto
  const footerTopY = 1136;
  ctx.fillStyle = '#CBBFA9';
  ctx.fillRect(140, footerTopY, PASS_WIDTH - 280, 1.5);

  // Aislamiento estricto: Tier B jamás muestra el 16 de Julio
  const tierDateCopy =
    guest.tier === 'A'
      ? '16 y 17 de Julio, 2027'
      : '17 de Julio, 2027 · 13:30 hrs';

  ctx.fillStyle = '#2D231E';
  ctx.font = '500 44px "Cormorant Garamond", "Playfair Display", Georgia, serif';
  ctx.fillText(tierDateCopy, centerX, footerTopY + 78);

  ctx.fillStyle = '#3C4224';
  ctx.font = '600 26px "Plus Jakarta Sans", Inter, sans-serif';
  drawTrackedText(
    ctx,
    `${EVENT_DETAILS.venue.name.toUpperCase()} · ${EVENT_DETAILS.venue.cityState.toUpperCase()}`,
    centerX,
    footerTopY + 138,
    3,
  );

  ctx.fillStyle = '#4A3D35';
  ctx.font = '500 25px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillText(EVENT_DETAILS.venue.address, centerX, footerTopY + 188);

  ctx.fillStyle = '#5E4F46';
  ctx.font = '600 22px "Plus Jakarta Sans", Inter, sans-serif';
  drawTrackedText(
    ctx,
    `CLAVE: ${guest.id_slug.toUpperCase()}`,
    centerX,
    PASS_HEIGHT - 92,
    3,
  );

  // 10. Exportar PNG y descargar
  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob((generated) => resolve(generated), 'image/png');
  });

  const link = document.createElement('a');
  link.download = PASS_FILENAME;
  link.rel = 'noopener';

  if (blob) {
    const objectUrl = window.URL.createObjectURL(blob);
    link.href = objectUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => {
      window.URL.revokeObjectURL(objectUrl);
    }, 1500);
    return true;
  }

  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}
