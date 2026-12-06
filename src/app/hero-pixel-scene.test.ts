import { describe, expect, it } from "vitest";
import { graphFrame, graphPeriod, graphStill } from "./hero-pixel-scene";

describe("homepage pixel chart", () => {
  it("builds from a single face to 33 tiles and keeps all of them after the reshuffle", () => {
    expect(graphFrame(1, 900, 318).faces).toHaveLength(1);
    const full = graphFrame(8.4, 900, 318);
    const settled = graphFrame(graphStill, 900, 318);
    expect(full.faces).toHaveLength(33);
    expect(settled.faces).toHaveLength(full.faces.length);
    const palette = (frame: typeof full) => frame.faces.map((f) => f.color.join(",")).sort();
    expect(palette(settled)).toEqual(palette(full));
    expect(settled.faces.map((face) => face.points)).not.toEqual(full.faces.map((face) => face.points));
    expect(settled.baseline).toBe(full.baseline);
  });

  it("pulls back without clipping the wide or narrow art and clears before looping", () => {
    for (const [width, height] of [[900, 318], [390, 345]]) {
      for (const t of [8.4, 10.8, 12.1, graphStill]) {
        const points = graphFrame(t, width, height).faces.flatMap((f) => f.points);
        expect(points.every(([x, y]) => x >= 0 && x <= width && y >= 0 && y <= height)).toBe(true);
      }
      expect(graphFrame(graphPeriod - .1, width, height).faces).toHaveLength(0);
    }
  });
});
