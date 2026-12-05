// make.fun bounty news-image-20261204 — "Sum up 4 December's world news in one image".
//
// The program draws one 1024x1024 front page for Friday 4 December 2026 and writes it to
// /output/entry.png (MAKEFUN_OUTPUT_DIR stands in for /output outside the grader).
// Standard library only, no network, and no randomness: the same bytes every run.

import { deflateSync } from 'node:zlib';
import { writeFileSync, chmodSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const W = 1024;
const H = 1024;

type RGB = readonly [number, number, number];

const INK: RGB = [11, 18, 32];
const PANEL: RGB = [23, 34, 55];
const CREAM: RGB = [245, 239, 227];
const AMBER: RGB = [240, 178, 60];
const ASH: RGB = [158, 176, 200];
const RED: RGB = [214, 82, 75];

const px = new Uint8Array(W * H * 3);

function put(x: number, y: number, c: RGB): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0];
  px[i + 1] = c[1];
  px[i + 2] = c[2];
}

function fillRect(x: number, y: number, w: number, h: number, c: RGB): void {
  const x0 = Math.max(0, Math.round(x));
  const y0 = Math.max(0, Math.round(y));
  const x1 = Math.min(W, Math.round(x + w));
  const y1 = Math.min(H, Math.round(y + h));
  for (let yy = y0; yy < y1; yy++) {
    for (let xx = x0; xx < x1; xx++) put(xx, yy, c);
  }
}

function strokeRect(x: number, y: number, w: number, h: number, c: RGB, t = 1): void {
  fillRect(x, y, w, t, c);
  fillRect(x, y + h - t, w, t, c);
  fillRect(x, y, t, h, c);
  fillRect(x + w - t, y, t, h, c);
}

function circleStroke(cx: number, cy: number, r: number, c: RGB, t = 2): void {
  const steps = Math.ceil(2 * Math.PI * r * 2);
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * 2 * Math.PI;
    fillRect(cx + Math.cos(a) * r - t / 2, cy + Math.sin(a) * r - t / 2, t, t, c);
  }
}

/** An ellipse outline — the globe's meridians and equator. */
function ellipseStroke(cx: number, cy: number, rx: number, ry: number, c: RGB, t = 2): void {
  const steps = Math.ceil(2 * Math.PI * Math.max(rx, ry) * 2);
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * 2 * Math.PI;
    fillRect(cx + Math.cos(a) * rx - t / 2, cy + Math.sin(a) * ry - t / 2, t, t, c);
  }
}

/** The emblem beside the masthead: a wireframe globe. */
function drawGlobe(cx: number, cy: number, r: number): void {
  circleStroke(cx, cy, r, AMBER, 3);
  ellipseStroke(cx, cy, r * 0.45, r, AMBER, 2);
  ellipseStroke(cx, cy, r, r * 0.42, AMBER, 2);
  fillRect(cx - r - 6, cy - 1, r * 2 + 12, 3, AMBER);
}

// ---- 5x7 bitmap typeface -------------------------------------------------
// One string per row, five characters wide, seven rows tall.

const GLYPHS: Record<string, string[]> = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'],
  D: ['###..', '#..#.', '#...#', '#...#', '#...#', '#..#.', '###..'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.###.', '#...#', '#....', '#.###', '#...#', '#...#', '.###.'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '#####'],
  J: ['..###', '...#.', '...#.', '...#.', '...#.', '#..#.', '.##..'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  N: ['#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  Q: ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '##.##', '#...#'],
  X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
  '0': ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'],
  '1': ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '#####'],
  '2': ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
  '3': ['#####', '...#.', '..#..', '...#.', '....#', '#...#', '.###.'],
  '4': ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
  '5': ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  '6': ['..##.', '.#...', '#....', '####.', '#...#', '#...#', '.###.'],
  '7': ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'],
  '8': ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'],
  '9': ['.###.', '#...#', '#...#', '.####', '....#', '...#.', '.##..'],
  ' ': ['.....', '.....', '.....', '.....', '.....', '.....', '.....'],
  '-': ['.....', '.....', '.....', '#####', '.....', '.....', '.....'],
  '.': ['.....', '.....', '.....', '.....', '.....', '.##..', '.##..'],
  ',': ['.....', '.....', '.....', '.....', '.##..', '.##..', '.#...'],
  ':': ['.....', '.##..', '.##..', '.....', '.##..', '.##..', '.....'],
  '/': ['....#', '...#.', '...#.', '..#..', '.#...', '.#...', '#....'],
  "'": ['..#..', '..#..', '.....', '.....', '.....', '.....', '.....'],
  '$': ['..#..', '.####', '#.#..', '.###.', '..#.#', '####.', '..#..'],
  '%': ['#...#', '#..#.', '...#.', '..#..', '.#...', '#..#.', '#...#'],
  '!': ['..#..', '..#..', '..#..', '..#..', '..#..', '.....', '..#..'],
  '+': ['.....', '..#..', '..#..', '#####', '..#..', '..#..', '.....'],
  '&': ['.##..', '#..#.', '.##..', '##.#.', '#..#.', '#...#', '.##.#'],
  '(': ['...#.', '..#..', '.#...', '.#...', '.#...', '..#..', '...#.'],
  ')': ['.#...', '..#..', '...#.', '...#.', '...#.', '..#..', '.#...'],
  '*': ['.....', '#.#.#', '.###.', '#####', '.###.', '#.#.#', '.....'],
};

const CW = 5; // glyph columns
const CH = 7; // glyph rows
const GAP = 1; // blank columns between glyphs

function glyph(ch: string): string[] {
  return GLYPHS[ch] ?? GLYPHS[' ']!;
}

/** Width in pixels of `text` drawn at `scale`, including letter spacing. */
function textWidth(text: string, scale: number, tracking = 0): number {
  if (text.length === 0) return 0;
  return (text.length * (CW + GAP) - GAP + tracking * (text.length - 1)) * scale;
}

function drawText(x: number, y: number, text: string, scale: number, c: RGB, tracking = 0): number {
  let cx = x;
  for (const ch of text) {
    const rows = glyph(ch);
    for (let ry = 0; ry < CH; ry++) {
      const row = rows[ry]!;
      for (let rx = 0; rx < CW; rx++) {
        if (row[rx] === '#') fillRect(cx + rx * scale, y + ry * scale, scale, scale, c);
      }
    }
    cx += (CW + GAP + tracking) * scale;
  }
  return cx - x;
}

/** Greedy word wrap to `maxPx` at `scale`. */
function wrap(text: string, scale: number, maxPx: number, tracking = 0): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const next = line === '' ? word : `${line} ${word}`;
    if (textWidth(next, scale, tracking) <= maxPx || line === '') {
      line = next;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

// ---- the page ------------------------------------------------------------

interface Story {
  tag: string;
  kicker: string;
  headline: string;
}

// The day as the news services reported it on Friday 4 December 2026 (UTC).
const STORIES: Story[] = [
  { tag: 'MIDDLE EAST', kicker: '3 TANKERS', headline: 'MINES HIT SHIPS IN HORMUZ' },
  { tag: 'NORTH AMERICA', kicker: '6,000 LOST', headline: 'US PAYROLLS FALL AS HIRING STALLS' },
  { tag: 'EUROPE', kicker: '24 HOURS', headline: "STRIKE SHUTS ITALY'S TRAINS" },
  { tag: 'RUSSIA - UKRAINE', kicker: 'FAKE CALL', headline: 'MOSCOW SUMMONS UK AND FRANCE ENVOYS' },
  { tag: 'GAZA', kicker: '500 TROOPS', headline: 'FORCE TO DEPLOY WITHIN 60 DAYS' },
  { tag: 'ASIA - PAPUA', kicker: '62 DEAD', headline: 'RIOTS SWEEP PAPUA AS 11,000 FLEE' },
  { tag: 'ASIA - MYANMAR', kicker: 'GENOCIDE', headline: 'MYANMAR RALLIES OVER ICJ RULING' },
  { tag: 'SOUTH AMERICA', kicker: '6,500 DEAD', headline: 'VENEZUELA QUAKE BILL: $22BN' },
];

const MARGIN = 40;
const GUTTER = 24;
const CARD_W = (W - MARGIN * 2 - GUTTER) / 2;
const GRID_TOP = 182;
const ROW_GAP = 16;
const CARD_H = (984 - GRID_TOP - ROW_GAP * 3) / 4;
const PAD = 20;

function drawPage(): void {
  fillRect(0, 0, W, H, INK);

  // Masthead.
  drawText(MARGIN, 34, 'THE WORLD IN ONE DAY', 3, AMBER, 3);
  drawText(MARGIN, 66, 'FRIDAY 4 DECEMBER 2026', 6, CREAM, 0);
  drawText(MARGIN, 122, 'EIGHT STORIES - ONE DAY', 3, ASH, 2);
  drawGlobe(W - MARGIN - 40, 96, 40);
  fillRect(MARGIN, 156, W - MARGIN * 2, 3, AMBER);

  STORIES.forEach((story, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = MARGIN + col * (CARD_W + GUTTER);
    const y = GRID_TOP + row * (CARD_H + ROW_GAP);

    fillRect(x, y, CARD_W, CARD_H, PANEL);
    fillRect(x, y, 4, CARD_H, AMBER);

    const tx = x + PAD;
    const inner = CARD_W - PAD * 2;

    drawText(tx, y + 18, story.tag, 3, AMBER, 1);
    drawText(tx, y + 50, story.kicker, 7, CREAM, 0);

    // Scale 4 holds about 17 characters a line; a longer headline steps down to 3 rather
    // than losing a word off the card.
    let scale = 4;
    let lines = wrap(story.headline, scale, inner);
    if (lines.length > 2) {
      scale = 3;
      lines = wrap(story.headline, scale, inner);
    }
    const leading = scale * 7 + 2;
    lines.forEach((line, li) => {
      if (li > 2) return;
      drawText(tx, y + 110 + li * leading, line, scale, ASH);
    });

    // Index chip in the card's top-right corner.
    const chip = String(i + 1).padStart(2, '0');
    drawText(x + CARD_W - PAD - textWidth(chip, 2), y + 20, chip, 2, RED);
  });

  // Footer line: the rest of the day's breadth.
  drawText(MARGIN, 992, 'ALSO: NEPAL 5,366 DEAD - INDIA HIKE - EL NINO HIGH', 3, ASH, 0);
}

// ---- PNG writer ----------------------------------------------------------

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (const b of bytes) c = CRC_TABLE[(c ^ b) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Uint8Array): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), Buffer.from(data)]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

function encodePng(): Buffer {
  const stride = W * 3 + 1;
  const raw = Buffer.alloc(stride * H);
  for (let y = 0; y < H; y++) {
    raw[y * stride] = 0; // filter: none
    Buffer.from(px.buffer, px.byteOffset + y * W * 3, W * 3).copy(raw, y * stride + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type: truecolour RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', new Uint8Array(0)),
  ]);
}

drawPage();

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const outFile = join(outDir, 'entry.png');
const png = encodePng();
writeFileSync(outFile, png);
chmodSync(outFile, 0o644);
console.error(`wrote ${outFile}: ${png.length} bytes, ${W}x${H}`);
