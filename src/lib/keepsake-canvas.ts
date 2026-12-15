import type { EventRecord } from './event-types';
import { formatEventCoupleNames, parseScheduleJson } from './event-utils';
import type { WeddingRecord } from './types';

const CARD_WIDTH = 1080;
const INNER_MARGIN = 72;
const SAFE_TEXT_WIDTH = 836;

/** Split text into wrapped lines that fit within maxWidth using canvas text measurement. */
export function wrapCanvasLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const clean = (text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const words = clean.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (ctx.measureText(word).width <= maxWidth) {
        current = word;
      } else {
        // Break overly long single token safely
        let chunk = '';
        for (const ch of word) {
          if (ctx.measureText(chunk + ch).width <= maxWidth) {
            chunk += ch;
          } else {
            if (chunk) lines.push(chunk);
            chunk = ch;
          }
        }
        current = chunk;
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
): number {
  const lines = wrapCanvasLines(ctx, text, maxWidth);
  let y = startY;
  for (const line of lines) {
    ctx.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}

function drawGoldFrameAndDecor(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  accentColor: string,
): void {
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#FCF8F2');
  bg.addColorStop(0.5, '#F6EFE3');
  bg.addColorStop(1, '#EFE3D1');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle ambient glow
  const glow = ctx.createRadialGradient(w / 2, h * 0.34, 60, w / 2, h * 0.34, w * 0.65);
  glow.addColorStop(0, 'rgba(212, 175, 55, 0.14)');
  glow.addColorStop(1, 'rgba(212, 175, 55, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Subtle geometric diamond lattice
  ctx.save();
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.08)';
  ctx.lineWidth = 1.2;
  for (let gx = -h; gx < w + h; gx += 120) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx + h, h);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(gx + h, 0);
    ctx.lineTo(gx, h);
    ctx.stroke();
  }
  ctx.restore();

  // Outer & inner metallic gold borders
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 6;
  ctx.strokeRect(42, 42, w - 84, h - 84);
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 2;
  ctx.strokeRect(INNER_MARGIN, INNER_MARGIN, w - INNER_MARGIN * 2, h - INNER_MARGIN * 2);

  // Decorative Islamic corner rosettes
  const corners: Array<[number, number]> = [
    [INNER_MARGIN, INNER_MARGIN],
    [w - INNER_MARGIN, INNER_MARGIN],
    [INNER_MARGIN, h - INNER_MARGIN],
    [w - INNER_MARGIN, h - INNER_MARGIN],
  ];
  for (const [cx, cy] of corners) {
    ctx.fillStyle = '#D4AF37';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 18);
    ctx.lineTo(cx + 18, cy);
    ctx.lineTo(cx, cy + 18);
    ctx.lineTo(cx - 18, cy);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawOrnamentalDivider(ctx: CanvasRenderingContext2D, y: number): void {
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(220, y);
  ctx.lineTo(495, y);
  ctx.moveTo(585, y);
  ctx.lineTo(860, y);
  ctx.stroke();

  ctx.fillStyle = '#D4AF37';
  ctx.beginPath();
  ctx.moveTo(540, y - 10);
  ctx.lineTo(552, y);
  ctx.lineTo(540, y + 10);
  ctx.lineTo(528, y);
  ctx.closePath();
  ctx.fill();
}

function triggerCanvasDownload(canvas: HTMLCanvasElement, filename: string): void {
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

function drawRoundedBoxPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/** Draw and download a decorative, non-overlapping PNG keepsake card for Mehfil-e-Naat & Bayan. */
export function downloadMehfilKeepsakePng(event: EventRecord): void {
  const measureCanvas = document.createElement('canvas');
  measureCanvas.width = CARD_WIDTH;
  measureCanvas.height = 100;
  const mCtx = measureCanvas.getContext('2d');
  if (!mCtx) return;

  const slots = parseScheduleJson(event.schedule_json);
  const coupleNames = formatEventCoupleNames(event.bride_name, event.groom_name);
  const venueLine = [event.venue_name, event.venue_address].filter(Boolean).join(' — ');

  // Measure every dynamic wrapped text block first so nothing ever overlaps or clips
  mCtx.font = '700 54px Lora, Georgia, serif';
  const titleLines = wrapCanvasLines(mCtx, event.event_title, SAFE_TEXT_WIDTH);

  mCtx.font = '700 40px Lora, Georgia, serif';
  const coupleLines = coupleNames ? wrapCanvasLines(mCtx, coupleNames, 760) : [];

  mCtx.font = 'italic 28px Lora, Georgia, serif';
  const hostLines = wrapCanvasLines(mCtx, event.host_name, SAFE_TEXT_WIDTH);

  mCtx.font = '600 28px Lora, Georgia, serif';
  const venueLines = wrapCanvasLines(mCtx, venueLine, 780);

  mCtx.font = 'italic 25px Lora, Georgia, serif';
  const closingLines = wrapCanvasLines(mCtx, event.closing_message, 780);

  mCtx.font = '700 32px Amiri, Georgia, serif';
  const duaArLines = wrapCanvasLines(mCtx, event.closing_dua_arabic, 760);

  mCtx.font = 'italic 23px Lora, Georgia, serif';
  const duaEnLines = wrapCanvasLines(mCtx, event.closing_dua_translation, 760);

  const scheduleRows = Math.ceil(slots.length / 2);
  const totalHeight = Math.max(
    1660,
    310 +
      titleLines.length * 64 +
      (coupleLines.length > 0 ? coupleLines.length * 48 + 90 : 0) +
      hostLines.length * 38 +
      160 +
      180 +
      scheduleRows * 124 +
      venueLines.length * 36 +
      130 +
      closingLines.length * 34 +
      duaArLines.length * 46 +
      duaEnLines.length * 32 +
      230,
  );

  const c = document.createElement('canvas');
  c.width = CARD_WIDTH;
  c.height = totalHeight;
  const ctx = c.getContext('2d');
  if (!ctx) return;

  drawGoldFrameAndDecor(ctx, CARD_WIDTH, totalHeight, '#0F2922');

  ctx.textAlign = 'center';
  let y = 175;

  // Bismillah Header
  ctx.fillStyle = '#A6821E';
  ctx.font = '700 44px Amiri, Georgia, serif';
  ctx.fillText('بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', 540, y);
  y += 46;
  ctx.fillStyle = '#0F2922';
  ctx.font = '600 20px Inter, sans-serif';
  ctx.fillText('BISMILLAHIR RAHMANIR RAHIM', 540, y);
  y += 42;

  drawOrnamentalDivider(ctx, y);
  y += 72;

  // Event Title
  ctx.fillStyle = '#0F2922';
  ctx.font = '700 54px Lora, Georgia, serif';
  y = drawWrappedText(ctx, event.event_title, 540, y, SAFE_TEXT_WIDTH, 64);

  // Optional Wedding Couple Plaque
  if (coupleLines.length > 0) {
    y += 14;
    const plaqueH = 56 + coupleLines.length * 48;
    ctx.fillStyle = '#0F2922';
    drawRoundedBoxPath(ctx, 140, y, 800, plaqueH, 24);
    ctx.fill();
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = 'rgba(243, 229, 171, 0.85)';
    ctx.font = '600 18px Inter, sans-serif';
    ctx.fillText('CELEBRATING THE BLESSED UNION OF', 540, y + 36);

    ctx.fillStyle = '#F3E5AB';
    ctx.font = '700 40px Lora, Georgia, serif';
    drawWrappedText(ctx, coupleNames, 540, y + 84, 760, 48);
    y += plaqueH + 34;
  } else {
    y += 12;
  }

  // Host
  ctx.fillStyle = '#6B5B4E';
  ctx.font = 'italic 28px Lora, Georgia, serif';
  y = drawWrappedText(ctx, event.host_name, 540, y, SAFE_TEXT_WIDTH, 38);
  y += 26;

  drawOrnamentalDivider(ctx, y);
  y += 58;

  // Date & Hijri
  ctx.fillStyle = '#0F2922';
  ctx.font = '700 38px Lora, Georgia, serif';
  ctx.fillText(event.display_date, 540, y);
  y += 46;
  ctx.fillStyle = '#A6821E';
  ctx.font = '600 28px Lora, Georgia, serif';
  ctx.fillText(event.hijri_date, 540, y);
  y += 52;

  // Speakers Row (2 clean side-by-side cards with internal wrapping)
  const spCardW = 400;
  const spCardH = 148;
  const speakers = [
    { x: 120, name: event.speaker_1_name, role: event.speaker_1_role },
    { x: 560, name: event.speaker_2_name, role: event.speaker_2_role },
  ];
  for (const sp of speakers) {
    ctx.fillStyle = '#FFFFFF';
    drawRoundedBoxPath(ctx, sp.x, y, spCardW, spCardH, 20);
    ctx.fill();
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.75)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#A6821E';
    ctx.font = '700 18px Inter, sans-serif';
    ctx.fillText(sp.role.toUpperCase(), sp.x + spCardW / 2, y + 40);

    ctx.fillStyle = '#0F2922';
    ctx.font = '700 28px Lora, Georgia, serif';
    drawWrappedText(ctx, sp.name, sp.x + spCardW / 2, y + 86, spCardW - 44, 34);
  }
  y += spCardH + 38;

  // 4-Slot Schedule Grid (2x2 clean boxes)
  ctx.fillStyle = '#0F2922';
  ctx.font = '700 20px Inter, sans-serif';
  ctx.fillText('PROGRAM & TIMINGS', 540, y);
  y += 24;

  const slotW = 400;
  const slotH = 98;
  for (let i = 0; i < slots.length; i++) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const sx = col === 0 ? 120 : 560;
    const sy = y + row * (slotH + 18);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    drawRoundedBoxPath(ctx, sx, sy, slotW, slotH, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(15, 41, 34, 0.2)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#0F2922';
    ctx.font = '600 24px Lora, Georgia, serif';
    ctx.fillText(slots[i].label, sx + slotW / 2, sy + 40);

    ctx.fillStyle = '#A6821E';
    ctx.font = '700 22px Inter, sans-serif';
    ctx.fillText(slots[i].time, sx + slotW / 2, sy + 76);
  }
  y += scheduleRows * (slotH + 18) + 34;

  // Venue Card Box
  const venueBoxH = 66 + venueLines.length * 36;
  ctx.fillStyle = 'rgba(15, 41, 34, 0.05)';
  drawRoundedBoxPath(ctx, 120, y, 840, venueBoxH, 20);
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#A6821E';
  ctx.font = '700 18px Inter, sans-serif';
  ctx.fillText('VENUE & LOCATION', 540, y + 34);
  ctx.fillStyle = '#0F2922';
  ctx.font = '600 28px Lora, Georgia, serif';
  drawWrappedText(ctx, venueLine, 540, y + 72, 780, 36);
  y += venueBoxH + 34;

  // Closing Note & Dua Box
  ctx.fillStyle = '#352A22';
  ctx.font = 'italic 25px Lora, Georgia, serif';
  y = drawWrappedText(ctx, event.closing_message, 540, y, 780, 34);
  y += 14;

  const duaBoxH = 56 + duaArLines.length * 46 + duaEnLines.length * 32;
  ctx.fillStyle = '#FFFFFF';
  drawRoundedBoxPath(ctx, 120, y, 840, duaBoxH, 22);
  ctx.fill();
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 2;
  ctx.stroke();

  let dy = y + 52;
  ctx.fillStyle = '#A6821E';
  ctx.font = '700 32px Amiri, Georgia, serif';
  dy = drawWrappedText(ctx, event.closing_dua_arabic, 540, dy, 760, 46);
  dy += 6;
  ctx.fillStyle = '#6B5B4E';
  ctx.font = 'italic 23px Lora, Georgia, serif';
  drawWrappedText(ctx, event.closing_dua_translation, 540, dy, 760, 32);

  triggerCanvasDownload(c, `${event.slug}-mehfil-keepsake.png`);
}

/** Draw and download a decorative, non-overlapping PNG keepsake card for a Wedding invitation. */
export function downloadWeddingKeepsakePng(wedding: WeddingRecord): void {
  const mCanvas = document.createElement('canvas');
  mCanvas.width = CARD_WIDTH;
  mCanvas.height = 100;
  const mCtx = mCanvas.getContext('2d');
  if (!mCtx) return;

  mCtx.font = 'italic 30px Lora, Georgia, serif';
  const hostLines = wrapCanvasLines(mCtx, wedding.hosts_text, SAFE_TEXT_WIDTH);
  mCtx.font = '700 66px Lora, Georgia, serif';
  const brideLines = wrapCanvasLines(mCtx, wedding.bride_name, SAFE_TEXT_WIDTH);
  const groomLines = wrapCanvasLines(mCtx, wedding.groom_name, SAFE_TEXT_WIDTH);
  mCtx.font = '600 28px Lora, Georgia, serif';
  const venueText = [wedding.venue_name, wedding.venue_address].filter(Boolean).join(' — ');
  const venueLines = wrapCanvasLines(mCtx, venueText, 780);
  mCtx.font = 'italic 26px Lora, Georgia, serif';
  const dressLines = wrapCanvasLines(mCtx, `Dress Code: ${wedding.dress_code}`, 780);

  const totalHeight = Math.max(
    1620,
    460 +
      hostLines.length * 40 +
      brideLines.length * 74 +
      groomLines.length * 74 +
      520 +
      venueLines.length * 36 +
      dressLines.length * 34 +
      160,
  );

  const c = document.createElement('canvas');
  c.width = CARD_WIDTH;
  c.height = totalHeight;
  const ctx = c.getContext('2d');
  if (!ctx) return;

  drawGoldFrameAndDecor(ctx, CARD_WIDTH, totalHeight, '#A6821E');

  ctx.textAlign = 'center';
  let y = 180;

  ctx.fillStyle = '#A6821E';
  ctx.font = '700 44px Amiri, Georgia, serif';
  ctx.fillText('بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', 540, y);
  y += 46;
  ctx.font = '500 22px Inter, sans-serif';
  ctx.fillStyle = '#6B5B4E';
  ctx.fillText('BISMILLAHIR RAHMANIR RAHIM', 540, y);
  y += 46;

  drawOrnamentalDivider(ctx, y);
  y += 66;

  ctx.fillStyle = '#5B4A3E';
  ctx.font = 'italic 30px Lora, Georgia, serif';
  y = drawWrappedText(ctx, wedding.hosts_text, 540, y, SAFE_TEXT_WIDTH, 40);
  y += 46;

  ctx.fillStyle = '#9C7516';
  ctx.font = '700 66px Lora, Georgia, serif';
  y = drawWrappedText(ctx, wedding.bride_name, 540, y, SAFE_TEXT_WIDTH, 74);
  ctx.font = 'italic 50px Lora, Georgia, serif';
  ctx.fillStyle = '#D4AF37';
  ctx.fillText('&', 540, y + 6);
  y += 68;
  ctx.fillStyle = '#9C7516';
  ctx.font = '700 66px Lora, Georgia, serif';
  y = drawWrappedText(ctx, wedding.groom_name, 540, y, SAFE_TEXT_WIDTH, 74);
  y += 28;

  ctx.fillStyle = '#A6821E';
  ctx.font = '700 32px Amiri, Georgia, serif';
  ctx.fillText('بَارَكَ اللَّهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ', 540, y);
  y += 50;

  drawOrnamentalDivider(ctx, y);
  y += 68;

  ctx.fillStyle = '#352A22';
  ctx.font = '700 42px Lora, Georgia, serif';
  ctx.fillText(wedding.display_date, 540, y);
  y += 48;
  ctx.fillStyle = '#A6821E';
  ctx.font = '500 30px Lora, Georgia, serif';
  ctx.fillText(wedding.hijri_date, 540, y);
  y += 64;

  ctx.fillStyle = '#352A22';
  ctx.font = '500 28px Inter, sans-serif';
  ctx.fillText(`Nikah: ${wedding.nikah_time}`, 540, y);
  y += 46;
  ctx.fillText(wedding.dinner_time, 540, y);
  y += 62;

  ctx.fillStyle = '#6B5B4E';
  ctx.font = '600 28px Lora, Georgia, serif';
  y = drawWrappedText(ctx, venueText, 540, y, 780, 36);
  y += 24;
  ctx.font = 'italic 26px Lora, Georgia, serif';
  drawWrappedText(ctx, `Dress Code: ${wedding.dress_code}`, 540, y, 780, 34);

  triggerCanvasDownload(c, `${wedding.slug}-keepsake.png`);
}
