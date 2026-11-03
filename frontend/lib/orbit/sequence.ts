// Scroll-scrubbed film: numbered WebP frames drawn to a canvas with "cover" framing and a
// crossfade between neighbours, so a 61-frame clip still glides at any scroll speed.

export type Sequence = { frames: HTMLImageElement[]; loaded: boolean[] };

export function frameUrls(dir: string, n: number) {
  return Array.from({ length: n }, (_, i) => `${dir}/${String(i + 1).padStart(3, "0")}.webp`);
}

/** Loads the first frame now and the rest in order, a few at a time. */
export function loadSequence(urls: string[], onFirst?: () => void): Sequence {
  const seq: Sequence = { frames: [], loaded: urls.map(() => false) };
  let next = 0;
  const pump = () => {
    if (next >= urls.length) return;
    const i = next++;
    const img = new Image();
    img.decoding = "async";
    img.onload = () => { seq.loaded[i] = true; if (i === 0) onFirst?.(); pump(); };
    img.onerror = () => pump();
    img.src = urls[i];
    seq.frames[i] = img;
  };
  pump();
  // After the first frame, three loaders run side by side.
  setTimeout(() => { pump(); pump(); }, 50);
  return seq;
}

function nearestLoaded(seq: Sequence, i: number) {
  for (let d = 0; d < seq.frames.length; d++) {
    if (seq.loaded[i - d]) return i - d;
    if (seq.loaded[i + d]) return i + d;
  }
  return -1;
}

/** Draws position t (0..1) of the sequence into ctx, covering w×h. */
export function drawSequence(ctx: CanvasRenderingContext2D, seq: Sequence, t: number, w: number, h: number, zoom = 1) {
  const n = seq.frames.length;
  const x = Math.min(n - 1, Math.max(0, t * (n - 1)));
  const a = nearestLoaded(seq, Math.floor(x));
  if (a < 0) return false;
  const b = nearestLoaded(seq, Math.ceil(x));
  const mix = b > a ? (x - a) / (b - a) : 0;
  cover(ctx, seq.frames[a], w, h, zoom, 1);
  if (b !== a && mix > 0.02) cover(ctx, seq.frames[b], w, h, zoom, mix);
  return true;
}

function cover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, w: number, h: number, zoom: number, alpha: number) {
  const s = Math.max(w / img.naturalWidth, h / img.naturalHeight) * zoom;
  const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
  ctx.globalAlpha = 1;
}
