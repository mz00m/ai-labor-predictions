/** Decorative editorial art: bars reorganize into one woven surface, not a data series. */
export const graphPeriod = 29;
export const graphStill = 21.4;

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
// Quintic easing keeps velocity and acceleration continuous at both ends.
const glide = (x: number) => { const t = clamp(x); return t*t*t*(t*(6*t - 15) + 10); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const blend = (a: Color, b: Color, t: number): Color =>
  [0, 1, 2].map((i) => Math.round(mix(a[i], b[i], t))) as Color;

function wavePoint(x: number, row: number, width: number, height: number, t: number, spread: number): Point {
  const u = x / strands;
  const v = row / layers - .5;
  const angle = u * Math.PI * 2.08 - .66 + t * .38;
  const wave = height * (.125 * Math.sin(angle) + .013 * Math.sin(angle * 1.86 + .2 * v));
  // Widen the field as if pulling away; the headline and header never move.
  return [
    width * (.5 + (u - .5) * spread + .028 * v * Math.sin(angle + .5)),
    height * (.59 + v * (.235 + .098 * Math.cos(angle - .36))) + wave,
  ];
}

export function graphFrame(seconds: number, width: number, height: number) {
  const t = ((seconds % graphPeriod) + graphPeriod) % graphPeriod;
  const baseline = height * .84;
  const cell = Math.min(width / 37, height / 53);
  // The bars are arranged across the viewport, not inside the headline column.
  // Keep the camera move on the artwork: the climb starts to exceed the top
  // edge while the last exponential burst is still adding blocks.
  const surge = glide((t - 5.9) / 3.55);
  const cameraBack = glide((t - 9.1) / 4.05);
  const rise = height * (.0198 + .0083 * surge - .0101 * cameraBack);
  const lane = width / (heights.length - 1);
  const fade = 1 - glide((t - 25.2) / 3.05);
  const pullback = glide((t - 10.8) / 9.5);
  const spread = mix(.56, 1.025, pullback);
  const mesh = glide((t - 12.7) / 7.9);
  // Bring in the sway gently instead of having the destination already in full motion.
  const waveTime = 14 + (t - 14) * glide((t - 12.0) / 8.0);
  const baselineOpacity = fade * (1 - glide((t - 11.4) / 7.8));
  const faces: Face[] = [];
  const seams: Point[][] = [];

  for (let i = 0; i < tiles.length; i++) {
    const { col, row } = tiles[i];
    // The emitted tile count doubles every beat. Positions, not tile size, make the bars grow.
    const birth = startTime + doublingTime * Math.log2(i + 1);
    const born = ease((t - birth) / .24);
    if (!born || !fade) continue;

    const col2 = Math.floor(i / layers);
    const row2 = i % layers;
    // Adjacent columns move almost together, like fabric being pulled out in one piece.
    const roll = col2 / (strands - 1);
    const shift = glide((t - 10.9 - .75 * roll) / 7.8);
    const edge = Math.sin(shift * Math.PI);
    const dye = glide((t - 11.35 - .65 * roll) / 6.1);
    const x = col * lane;
    const y = baseline - (row + .51) * rise + (1 - born) * cell * .28;
    const tilt = edge * (.10 + .11 * Math.sin(roll * Math.PI * 2));
    const s = cell * .445 * (1 - .11 * edge);
    const startsAt = [[-s,-s],[s,-s],[s,s],[-s,s]].map(([dx,dy]): Point =>
      [x + dx * Math.cos(tilt) - dy * Math.sin(tilt),
       y + dx * Math.sin(tilt) + dy * Math.cos(tilt) - edge * cell * (.6 + .4 * roll)]);
    const endsAt = [[col2,row2],[col2+1,row2],[col2+1,row2+1],[col2,row2+1]]
      .map(([u,v]) => wavePoint(u,v,width,height,waveTime,spread));
    const color = blend(plum, palette[(col2 + row2) % palette.length], dye);
    const points = shift === 1 ? endsAt : startsAt.map(([ax,ay], j): Point =>
      [mix(ax, endsAt[j][0], shift), mix(ay, endsAt[j][1], shift)]);
    faces.push({
      points,
      color,
      alpha: born * fade * mix(.165, (row2 % 2 ? .032 : .044), mesh),
      line: born * fade * mix(.31, .087, mesh),
    });
  }

  // Fine interleaved strands appear only after the old tiles have become one surface.
  for (let line = 0; fade > 0 && mesh > 0 && line <= layers * 2; line++) {
    const row = line / 2;
    seams.push(Array.from({ length: 67 }, (_, i) => wavePoint(strands * i / 66, row, width, height, t, spread)));
  }

  const ribbon = mesh > 0 && fade > 0 ? [
    ...seams[0],
    ...seams[seams.length - 1].slice().reverse(),
  ] : [];
  // The wash blends in along the same boundaries, with no post-morph graphic swap.
  return { baseline, baselineOpacity, faces, seams, seamOpacity: mesh * fade, ribbon, ribbonOpacity: mesh * mesh * fade };
}

export function paintGraph(ctx: CanvasRenderingContext2D, seconds: number, width: number, height: number) {
  const { baseline, baselineOpacity, faces, seams, seamOpacity, ribbon, ribbonOpacity } = graphFrame(seconds, width, height);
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

  if (ribbonOpacity > 0) {
    const wash = ctx.createLinearGradient(0,0,width,0);
    wash.addColorStop(0, "transparent");
    wash.addColorStop(.17, `rgba(126,105,194,${.11 * ribbonOpacity})`);
    wash.addColorStop(.53, `rgba(98,160,165,${.092 * ribbonOpacity})`);
    wash.addColorStop(.87, `rgba(210,130,133,${.115 * ribbonOpacity})`);
    wash.addColorStop(1, "transparent");
    ctx.beginPath();
    ribbon.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.closePath();
    ctx.fillStyle = wash;
    ctx.fill();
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
