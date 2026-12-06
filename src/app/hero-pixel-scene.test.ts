import { describe, expect, it } from "vitest";
import { graphFrame, graphPeriod, graphStill } from "./hero-pixel-scene";

const colors = (frame: ReturnType<typeof graphFrame>) =>
  new Set(frame.faces.map((face) => face.color.join(",")));

describe("homepage pixel mesh", () => {
  it("starts compact and monochrome, then adds color while the same tiles rearrange", () => {
    expect(graphFrame(1, 900, 318).faces).toHaveLength(1);
    const bars = graphFrame(8.15, 900, 318);
    const shifting = graphFrame(11.4, 900, 318);
    const stable = graphFrame(graphStill, 900, 318);
    expect(bars.faces).toHaveLength(33);
    expect(colors(bars).size).toBe(1);
    expect(colors(shifting).size).toBeGreaterThan(1);
    expect(stable.faces).toHaveLength(bars.faces.length);
    const extent = (frame: typeof bars) => {
      const x = frame.faces.flatMap((face) => face.points.map(([v]) => v));
      return Math.max(...x) - Math.min(...x);
    };
    expect(extent(bars)).toBeLessThan(360);
    expect(extent(stable)).toBeGreaterThan(900);
  });

  it("forms connected quads with wave strands, and fades clear before restarting", () => {
    for (const [width, height] of [[900, 318], [390, 345]]) {
      const stable = graphFrame(graphStill, width, height);
      expect(stable.faces[0].points[2]).toEqual(stable.faces[1].points[1]);
      expect(stable.faces[0].points[1]).toEqual(stable.faces[3].points[0]);
      expect(stable.seamOpacity).toBe(1);
      for (const time of [8.2, 11.7, 15.1, graphStill]) {
        const y = graphFrame(time, width, height).faces.flatMap((face) => face.points.map((p) => p[1]));
        expect(y.every((v) => v > 0 && v < height)).toBe(true);
      }
      expect(graphFrame(graphPeriod - .1, width, height).faces).toHaveLength(0);
    }
  });
});
