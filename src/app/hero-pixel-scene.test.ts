import { describe, expect, it } from "vitest";
import { doublingTime, graphFrame, graphStill, startTime } from "./hero-pixel-scene";

const colors = (frame: ReturnType<typeof graphFrame>) =>
  new Set(frame.faces.map((face) => face.color.join(",")));

describe("homepage pixel mesh", () => {
  it("starts compact and monochrome, then adds color while the same tiles rearrange", () => {
    expect(graphFrame(1, 900, 318).faces).toHaveLength(1);
    const bars = graphFrame(10.55, 900, 318);
    const shifting = graphFrame(14.4, 900, 318);
    const stable = graphFrame(graphStill, 900, 318);
    expect(bars.faces).toHaveLength(256);
    expect(colors(bars).size).toBe(1);
    expect(colors(shifting).size).toBeGreaterThan(1);
    expect(stable.faces).toHaveLength(bars.faces.length);
    const extent = (frame: typeof bars) => {
      const x = frame.faces.flatMap((face) => face.points.map(([v]) => v));
      return Math.max(...x) - Math.min(...x);
    };
    expect(extent(bars)).toBeGreaterThan(890);
    expect(extent(stable)).toBeGreaterThan(900);
  });

  it("doubles at equal intervals without increasing the tile size", () => {
    for (let beat = 0; beat <= 8; beat++) {
      const frame = graphFrame(startTime + doublingTime * beat + .00001, 900, 318);
      expect(frame.faces).toHaveLength(2 ** beat);
    }
    const faceSize = (time: number) => {
      const [left, right] = graphFrame(time, 900, 318).faces[0].points;
      return right[0] - left[0];
    };
    expect(faceSize(10.55)).toBeCloseTo(faceSize(1));
    expect(faceSize(graphStill)).toBeLessThan(33);
  });

  it("brings in each face gently with a light edge", () => {
    const quarter = graphFrame(startTime + .15, 900, 318).faces[0];
    const middle = graphFrame(startTime + .31, 900, 318).faces[0];
    const full = graphFrame(startTime + .65, 900, 318).faces[0];
    expect(quarter.alpha).toBeLessThan(full.alpha * .12);
    expect(middle.alpha / full.alpha).toBeCloseTo(.5);
    expect(full.line).toBeLessThan(.15);
  });

  it("packs neighboring blocks side by side, without a gap opening as the stack grows", () => {
    for (const [width, height] of [[1366, 191], [390, 128], [320, 128], [900, 318]]) {
      const opened = graphFrame(2.25, width, height);
      const a = opened.faces[0].points;
      const b = opened.faces[1].points;
      expect(b[0][0] - a[1][0]).toBeLessThan(1);
      expect(b[0][0] - a[1][0]).toBeGreaterThanOrEqual(0);
      const nearEnd = graphFrame(10.55, width, height);
      const base = nearEnd.baseline;
      const aligned = nearEnd.faces.filter((face) => base - face.points[3][1] < 1);
      // Every lane meets the same baseline; top rows are revealed only on occupied columns.
      expect(aligned.length).toBeGreaterThan(14);
      for (let i = 1; i < aligned.length; i++) {
        expect(aligned[i].points[0][0] - aligned[i - 1].points[1][0]).toBeLessThan(1);
      }
    }
  });

  it("weaves in the ribbon gradually rather than swapping the scene", () => {
    for (let t = 11; t < 24; t += .1) {
      const a = graphFrame(t, 900, 318);
      const b = graphFrame(t + 1/60, 900, 318);
      expect(a.faces.length).toBe(b.faces.length);
      expect(Math.abs(a.ribbonOpacity - b.ribbonOpacity)).toBeLessThan(.01);
      expect(Math.max(...a.faces.flatMap((face, i) => face.points.map(([x,y], j) => {
        const [xx, yy] = b.faces[i].points[j];
        return Math.hypot(xx-x, yy-y);
      })))).toBeLessThan(4);
    }
    expect(graphFrame(11, 900, 318).ribbonOpacity).toBe(0);
    expect(graphFrame(graphStill, 900, 318).ribbonOpacity).toBe(1);
  });

  it("reaches both screen edges and breaks the top before pulling back", () => {
    for (const [width, height] of [[1366, 420], [390, 465]]) {
      const top = (t: number) => Math.min(...graphFrame(t, width, height).faces.flatMap((f) => f.points.map(([,y]) => y)));
      const x = graphFrame(10.55, width, height).faces.flatMap((f) => f.points.map(([v]) => v));
      expect(Math.min(...x)).toBeLessThan(1);
      expect(Math.max(...x)).toBeGreaterThan(width - 1);
      expect(top(10.25)).toBeLessThan(-height * .08);
      expect(top(13.8)).toBeGreaterThan(0); // safely back inside as the softer motion takes over
    }
  });

  it("forms connected quads with wave strands on wide and narrow layouts", () => {
    for (const [width, height] of [[1280, 179], [900, 318], [390, 128], [320, 128]]) {
      const stable = graphFrame(graphStill, width, height);
      expect(stable.faces[0].points[2]).toEqual(stable.faces[1].points[1]);
      expect(stable.faces[0].points[1]).toEqual(stable.faces[8].points[0]);
      expect(stable.seamOpacity).toBe(1);
      for (const time of [13.8, 17.1, graphStill]) {
        const y = graphFrame(time, width, height).faces.flatMap((face) => face.points.map((p) => p[1]));
        expect(y.every((v) => v > 0 && v < height)).toBe(true);
      }
    }
  });
  it("keeps the ribbon swaying without fading or replaying the build", () => {
    for (const [width, height] of [[1280, 179], [900, 318], [390, 128], [320, 128]]) {
      const still = graphFrame(graphStill, width, height);
      for (const time of [28, 29, 30, 300, 1800]) {
        const frame = graphFrame(time, width, height);
        expect(frame.baselineOpacity).toBe(0);
        expect(frame.ribbonOpacity).toBe(1);
        expect(frame.seamOpacity).toBe(1);
        expect(frame.faces).toHaveLength(256);
        expect(frame.faces[0].points).not.toEqual(still.faces[0].points);
      }
    }
  });
});
