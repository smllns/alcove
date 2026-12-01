import { SANS, type Rand } from './canvas';

// Simplified EAN-style barcode; reads as a barcode, scans as nothing.
export function drawBarcode(
  ctx: CanvasRenderingContext2D,
  isbn: string,
  x: number,
  y: number,
  rand: Rand,
) {
  const panelW = 196;
  const panelH = 118;
  ctx.fillStyle = '#fbf8f1';
  ctx.fillRect(x, y, panelW, panelH);

  ctx.fillStyle = '#16140f';
  ctx.font = `13px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText(
    `ISBN ${isbn.replace(/^(\d{3})(\d)(\d{3})(\d{5})(\d)$/, '$1-$2-$3-$4-$5')}`,
    x + 14,
    y + 22,
  );

  let bx = x + 16;
  const end = x + panelW - 16;
  const top = y + 30;
  const guard = (at: number) => {
    ctx.fillRect(at, top, 2, 70);
    ctx.fillRect(at + 4, top, 2, 70);
  };
  guard(bx);
  bx += 9;
  while (bx < end - 10) {
    const bar = 1 + Math.floor(rand() * 3);
    ctx.fillRect(bx, top, bar, 60);
    bx += bar + 1 + Math.floor(rand() * 3);
    if (Math.abs(bx - (x + panelW / 2)) < 2) guard(bx);
  }
  guard(end - 6);

  ctx.font = `14px ${SANS}`;
  ctx.letterSpacing = '3px';
  ctx.fillText(isbn, x + 16, y + panelH - 4);
  ctx.letterSpacing = '0px';
}
