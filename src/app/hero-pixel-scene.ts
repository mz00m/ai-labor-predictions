/** JobsData: one canvas frame of a horizontal pixel chart that lifts and re-sorts.
 *   Input time is seconds. Draw 0–21 in sequence; 14.6 is the reduced-motion still.
 *   This is decorative motion, not an encoding of measured data. */
export const graphPeriod = 21;
export const graphStill = 14.6;
const heights = [1, 1, 2, 2, 3, 5, 8, 11];
const starts = [0.25, 1.36, 2.63, 3.69, 4.62, 5.42, 6.09, 6.60];
const tones = [[136,107,185], [186,112,143], [83,147,139], [215,129,103], [193,150,91]];
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => { const t = clamp(x); return t*t*(3-2*t); };
const mix = (a: number, b: number, t: number) => a + (b-a)*t;
const move = new Map([
  ['7:6',[2,2]], ['7:7',[2,3]], ['7:8',[3,2]], ['7:9',[4,3]], ['7:10',[4,4]],
  ['6:5',[0,1]], ['6:6',[1,1]], ['6:7',[3,3]], ['5:4',[3,4]],
]);
export type GraphPoint = [number,number];
export type GraphFace = { points: GraphPoint[]; color: number[]; alpha: number; line: number; };
export function graphFrame(seconds: number, width: number, height: number) {
  const t = ((seconds % graphPeriod) + graphPeriod) % graphPeriod;
  const narrow = width < 630, baseline = height*(narrow ? .88 : .84);
  const wideCell = Math.min(width/(narrow ? 21 : 24),height/(narrow ? 16.2 : 15.2));
  const settle = ease((t-4.6)/3.6);
  const cell = wideCell*mix(1.13,1,settle);
  const step = width*.122*mix(1.065,1,settle);
  const center = width*.5, fade = 1-ease((t-18.2)/2.1);
  const faces: GraphFace[] = [];
  const ordered = [];
  for(let col=0;col<heights.length;col++) for(let row=0;row<heights[col];row++){
    const delay = starts[col]+row*.12;
    const born = ease((t-delay)/.33); if(!born || fade<=0) continue;
    const dst=move.get(col+':'+row), offset=(col+row)%4*.24;
    const travel=dst?ease((t-9.15-offset)/3.35):0;
    const arch=dst?Math.sin(travel*Math.PI):0;
    const x=center+(mix(col,dst?.[0] ?? col,travel)-3.5)*step;
    const y=baseline-(mix(row,dst?.[1] ?? row,travel)+.52+arch*(1.9+offset*2.5))*cell+(1-born)*cell*.24;
    const tilt=arch*((row%2?1:-1)*.44), skew=arch*cell*.27;
    const s=cell*.41, cos=Math.cos(tilt), sin=Math.sin(tilt);
    const front:GraphPoint[]=[[-s,-s],[s,-s],[s,s],[-s,s]].map(([a,b])=>[x+a*cos-b*sin,y+a*sin+b*cos]);
    const color=tones[(col*2+row*3)%tones.length];
    const alpha=born*fade*(.14+arch*.07);
    ordered.push({front,color,alpha,skew,arch});
  }
  // Movers pass visually in front of the fixed columns.
  ordered.sort((a,b)=>a.arch-b.arch);
  for (const { front:p, color, alpha, skew, arch } of ordered) {
    if(skew>.2){
      const deep=p.map(([x,y])=>[x+skew,y-skew*.69] as GraphPoint);
      faces.push({points:[p[0],deep[0],deep[1],p[1]],color,alpha:alpha*.58,line:.12*arch*fade});
      faces.push({points:[p[1],deep[1],deep[2],p[2]],color,alpha:alpha*.8,line:.13*arch*fade});
    }
    faces.push({points:p,color,alpha,line:(.23+arch*.11)*fade*Math.min(1,alpha/.09)});
  }
  return {baseline,faces};
}

export function paintGraph(ctx: CanvasRenderingContext2D, seconds: number, width: number, height: number){
  const {baseline,faces}=graphFrame(seconds,width,height);
  ctx.clearRect(0,0,width,height);
  const ink=ctx.createLinearGradient(0,0,width,0);
  ink.addColorStop(0,"rgba(105,82,132,0)"); ink.addColorStop(.12,"rgba(105,82,132,.16)");
  ink.addColorStop(.88,"rgba(105,82,132,.16)"); ink.addColorStop(1,"rgba(105,82,132,0)");
  ctx.beginPath();ctx.moveTo(0,baseline);ctx.lineTo(width,baseline);ctx.strokeStyle=ink;ctx.lineWidth=.75;ctx.stroke();
  for(const {points,color,alpha,line} of faces){
    ctx.beginPath();
    points.forEach(([x,y],index)=> index? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.closePath();
    ctx.fillStyle='rgba('+color.join(',')+','+alpha+')';ctx.fill();
    ctx.strokeStyle='rgba('+color.join(',')+','+line+')';ctx.lineWidth=.8;ctx.stroke();
  }
}
