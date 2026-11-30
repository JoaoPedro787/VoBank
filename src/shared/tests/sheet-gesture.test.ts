import {
  computeBodyExpandDragY,
  computeFooterCompensation,
  computeSheetDragY,
  computeSheetMetrics,
  projectVelocity,
  resolveSheetSnapTarget,
  rubberbandOffset,
} from "../utils/sheet-gesture";

describe("Sheet Gesture Physics & Detent Resolution (TDD)", () => {
  const WINDOW_HEIGHT = 800;
  // compact = 480 (0.6), maxHeight = 720 (0.9), compactY = 240
  const metrics = computeSheetMetrics(WINDOW_HEIGHT, 0.6, 0.9);

  it("should compute sheet metrics from window height and detent ratios", () => {
    expect(metrics.maxHeight).toBe(720);
    expect(metrics.compactHeight).toBe(480);
    expect(metrics.compactY).toBe(240);
    expect(metrics.expandedY).toBe(0);
  });

  it("should project upward and downward velocities with exponential decay", () => {
    expect(projectVelocity(0)).toBe(0);
    expect(projectVelocity(1000)).toBeGreaterThan(400);
    expect(projectVelocity(-1000)).toBeLessThan(-400);
  });

  it("should apply rubber-band resistance above expanded top edge", () => {
    const resisted = rubberbandOffset(-100, metrics.maxHeight);
    expect(resisted).toBeLessThan(0);
    expect(Math.abs(resisted)).toBeLessThan(100);

    const dragAboveTop = computeSheetDragY(0, -100, metrics.maxHeight);
    expect(dragAboveTop).toBe(resisted);
  });

  it("should clamp downward drag at maxHeight for top handle and at compactY for body expand", () => {
    expect(computeSheetDragY(metrics.compactY, 1000, metrics.maxHeight)).toBe(metrics.maxHeight);
    expect(computeBodyExpandDragY(metrics.compactY, 150, metrics.compactY, metrics.maxHeight)).toBe(
      metrics.compactY,
    );
    expect(
      computeBodyExpandDragY(metrics.compactY, -120, metrics.compactY, metrics.maxHeight),
    ).toBe(120);
  });

  it("should compensate footer translateY across expanded, compact, and dismiss", () => {
    expect(computeFooterCompensation(-30, metrics.compactY)).toBe(0);
    expect(computeFooterCompensation(0, metrics.compactY)).toBe(0);
    expect(computeFooterCompensation(120, metrics.compactY)).toBe(-120);
    expect(computeFooterCompensation(240, metrics.compactY)).toBe(-240);
    // Past compactY while dismissing, footer stays attached to the compact sheet bottom edge
    expect(computeFooterCompensation(400, metrics.compactY)).toBe(-240);
  });

  describe("resolveSheetSnapTarget from compact (0.6)", () => {
    it("should expand to 0.9 when dragged or flicked upward from compact", () => {
      expect(
        resolveSheetSnapTarget({
          currentDetent: "compact",
          translateY: 120,
          velocityY: -200,
          compactY: metrics.compactY,
          maxHeight: metrics.maxHeight,
        }),
      ).toBe("expanded");

      // Short quick upward flick from body or top handle
      expect(
        resolveSheetSnapTarget({
          currentDetent: "compact",
          translateY: 220,
          velocityY: -800,
          compactY: metrics.compactY,
          maxHeight: metrics.maxHeight,
        }),
      ).toBe("expanded");
    });

    it("should stay compact for tiny accidental drags", () => {
      expect(
        resolveSheetSnapTarget({
          currentDetent: "compact",
          translateY: 220,
          velocityY: 0,
          compactY: metrics.compactY,
          maxHeight: metrics.maxHeight,
        }),
      ).toBe("compact");

      expect(
        resolveSheetSnapTarget({
          currentDetent: "compact",
          translateY: 270,
          velocityY: 0,
          compactY: metrics.compactY,
          maxHeight: metrics.maxHeight,
        }),
      ).toBe("compact");
    });

    it("should dismiss when dragged or flicked downward past threshold from compact", () => {
      expect(
        resolveSheetSnapTarget({
          currentDetent: "compact",
          translateY: 480,
          velocityY: 100,
          compactY: metrics.compactY,
          maxHeight: metrics.maxHeight,
        }),
      ).toBe("dismiss");

      // Fast downward flick
      expect(
        resolveSheetSnapTarget({
          currentDetent: "compact",
          translateY: 270,
          velocityY: 1200,
          compactY: metrics.compactY,
          maxHeight: metrics.maxHeight,
        }),
      ).toBe("dismiss");
    });
  });

  describe("resolveSheetSnapTarget from expanded (0.9)", () => {
    it("should never return to compact on moderate downward drag — stays expanded instead", () => {
      expect(
        resolveSheetSnapTarget({
          currentDetent: "expanded",
          translateY: 130,
          velocityY: 120,
          compactY: metrics.compactY,
          maxHeight: metrics.maxHeight,
        }),
      ).toBe("expanded");
    });

    it("should dismiss directly on a deliberate downward drag or flick from top handle", () => {
      expect(
        resolveSheetSnapTarget({
          currentDetent: "expanded",
          translateY: 160,
          velocityY: 1000,
          compactY: metrics.compactY,
          maxHeight: metrics.maxHeight,
        }),
      ).toBe("dismiss");

      expect(
        resolveSheetSnapTarget({
          currentDetent: "expanded",
          translateY: 320,
          velocityY: 100,
          compactY: metrics.compactY,
          maxHeight: metrics.maxHeight,
        }),
      ).toBe("dismiss");
    });
  });
});
