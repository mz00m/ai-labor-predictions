/** Decorative editorial art: bars reorganize into one woven surface, not a data series. */
export const graphPeriod = 27;
export const graphStill = 20;

type Point = [number, number];
type Color = [number, number, number];
type Face = { points: Point[]; color: Color; alpha: number; line: number };

const heights = [1, 1, 2, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 20, 22, 25, 30, 41];
export const startTime = .26;
export const doublingTime = 1.24;
const plum: Color = [115, 95, 165];
const palette: Color[] = [[111, 94, 180], [143, 117, 207], [91, 160, 152], [192, 115, 156], [222, 143, 116]];
const tiles = heights.flatMap((size, col) => Array.from({ length: size }, (_, row) => ({col, row})));
const strands = 32;
const layers = 8;

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const blend = (a: Color, b: Color, t: number): Color =>
  [0, 1, 2].map((i) => Math.round(mix(a[i], b[i], t))) as Color;

function wavePoint(x: number, row: number, width: number, height: number, t: number, spread: number): Point {
  const u = x / strands;
  const v = row / layers - .5;
  const angle = u * Math.PI * 2.08 - .66 + t * .38;
  const wave = height * (.106 * Math.sin(angle) + .023 * Math.sin(angle * 1.86 + v));
  // Widen the field as if pulling away; the headline and header never move.
  return [
    width * (.5 + (u - .5) * spread + .028 * v * Math.sin(angle + .5)),
    height * (.59 + v * (.37 + .072 * Math.cos(angle - .36))) + wave,
  ];
}

export function graphFrame(seconds: number, width: number, height: number) {
  const t = ((seconds % graphPeriod) + graphPeriod) % graphPeriod;
  const baseline = height * .84;
  const cell = Math.min(width / 37, height / 53);
  const step = cell * 1.32;
  const fade = 1 - ease((t - 23.55) / 2.85);
  const pullback = ease((t - 11.0) / 6.6);
  const spread = mix(.56, 1.025, pullback);
  const mesh = ease((t - 15.4) / 3.4);
  const baselineOpacity = fade * (1 - ease((t - 13.0) / 3.8));
  const faces: Face[] = [];
  const seams: Point[][] = [];

  for (let i = 0; i < tiles.length; i++) {
    const { col, row } = tiles[i];
    // The emitted tile count doubles every beat. Positions, not tile size, make the bars grow.
    const birth = startTime + doublingTime * Math.log2(i + 1);
    const born = ease((t - birth) / .24);
    if (!born || !fade) continue;

    const shift = ease((t - 10.8 - (i % 9) * .115) / 6.8);
    const edge = Math.sin(shift * Math.PI);
    const dye = ease((t - 11.15 - (i % 9) * .14) / 4.2);
    const x = width * .5 + (col - (heights.length - 1) / 2) * step;
    const y = baseline - (row + .51) * cell + (1 - born) * cell * .28;
    const col2 = Math.floor(i / layers);
    const row2 = i % layers;
    const tilt = edge * (i % 2 ? .22 : -.22);
    const s = cell * .445 * (1 - .21 * edge);
    const startsAt = [[-s,-s],[s,-s],[s,s],[-s,s]].map(([dx,dy]): Point =>
      [x + dx * Math.cos(tilt) - dy * Math.sin(tilt),
       y + dx * Math.sin(tilt) + dy * Math.cos(tilt) - edge * cell * .55]);
    const endsAt = [[col2,row2],[col2+1,row2],[col2+1,row2+1],[col2,row2+1]]
      .map(([u,v]) => wavePoint(u,v,width,height,t,spread));
    const color = blend(plum, palette[(col2 + row2) % palette.length], dye);
    const points = shift === 1 ? endsAt : startsAt.map(([ax,ay], j): Point =>
      [mix(ax, endsAt[j][0], shift), mix(ay, endsAt[j][1], shift)]);
    faces.push({
      points,
      color,
      alpha: born * fade * mix(.165, (row2 % 2 ? .059 : .074), mesh),
      line: born * fade * mix(.31, .115, mesh),
    });
  }

  // Fine interleaved strands appear only after the old tiles have become one surface.
  for (let line = 0; fade > 0 && mesh > 0 && line <= layers * 2; line++) {
    const row = line / 2;
    seams.push(Array.from({ length: 67 }, (_, i) => wavePoint(strands * i / 66, row, width, height, t, spread)));
  }

  return { baseline, baselineOpacity, faces, seams, seamOpacity: mesh * fade };
}

export function paintGraph(ctx: CanvasRenderingContext2D, seconds: number, width: number, height: number) {
  const { baseline, baselineOpacity, faces, seams, seamOpacity } = graphFrame(seconds, width, height);
  ctx.clearRect(0,0,width,height);

  if (baselineOpacity > 0) {
    const ink = ctx.createLinearGradient(0,0,width,0);
    ink.addColorStop(0, "transparent");
    ink.addColorStop(.34, `rgba(105,82,132,${.13 * baselineOpacity})`);
    ink.addColorStop(.66, `rgba(105,82,132,${.13 * baselineOpacity})`);
    ink.addColorStop(1, "transparent");
    ctx.beginPath();
    ctx.moveTo(0,baseline);
    ctx.lineTo(width,baseline);
    ctx.strokeStyle = ink;
    ctx.lineWidth = .7;
    ctx.stroke();
  }

  for (const { points, color, alpha, line } of faces) {
    ctx.beginPath();
    points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.closePath();
    ctx.fillStyle = `rgba(${color.join(",")},${alpha})`;
    ctx.strokeStyle = `rgba(${color.join(",")},${line})`;
    ctx.lineWidth = .75;
    ctx.fill();
    ctx.stroke();
  }

  if (!seamOpacity) return;
  const strand = ctx.createLinearGradient(0,0,width,0);
  strand.addColorStop(0, "transparent");
  strand.addColorStop(.2, `rgba(121,99,186,${.18 * seamOpacity})`);
  strand.addColorStop(.6, `rgba(103,154,165,${.15 * seamOpacity})`);
  strand.addColorStop(.86, `rgba(203,139,124,${.16 * seamOpacity})`);
  strand.addColorStop(1, "transparent");
  ctx.strokeStyle = strand;
  ctx.lineWidth = .7;
  for (const points of seams) {
    ctx.beginPath();
    points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.stroke();
  }
}
