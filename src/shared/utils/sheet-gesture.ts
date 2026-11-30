export type SheetDetent = "compact" | "expanded";
export type SheetSnapTarget = SheetDetent | "dismiss";

export interface SheetMetrics {
  maxHeight: number;
  compactHeight: number;
  compactY: number;
  expandedY: 0;
}

export interface ResolveSheetSnapOptions {
  currentDetent: SheetDetent;
  translateY: number;
  velocityY: number;
  compactY: number;
  maxHeight: number;
}

/**
 * Clamps a numeric value between inclusive bounds on the UI or JS runtime.
 */
export function clampNumber(value: number, min: number, max: number): number {
  "worklet";
  return Math.min(Math.max(value, min), max);
}

/**
 * Projects where a flick gesture would naturally decelerate using Apple's decay curve.
 */
export function projectVelocity(velocity: number, decelerationRate = 0.998): number {
  "worklet";
  return ((velocity / 1000) * decelerationRate) / (1 - decelerationRate);
}

/**
 * Applies smooth rubber-band resistance when dragging past a boundary.
 */
export function rubberbandOffset(overshoot: number, dimension: number, constant = 0.55): number {
  "worklet";
  if (dimension <= 0) return 0;
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

/**
 * Computes fixed container heights and detent translateY offsets for a sheet.
 */
export function computeSheetMetrics(
  windowHeight: number,
  compactRatio = 0.6,
  expandedRatio = 0.9,
): SheetMetrics {
  "worklet";
  const safeHeight = Math.max(windowHeight, 320);
  const clampedExpanded = clampNumber(expandedRatio, 0.3, 1);
  const clampedCompact = clampNumber(compactRatio, 0.2, clampedExpanded);

  const maxHeight = Math.round(safeHeight * clampedExpanded);
  const compactHeight = Math.round(safeHeight * clampedCompact);
  const compactY = Math.max(0, maxHeight - compactHeight);

  return {
    maxHeight,
    compactHeight,
    compactY,
    expandedY: 0,
  };
}

/**
 * Translates a top-handle drag delta into a bounded sheet translateY with upward rubber-banding.
 */
export function computeSheetDragY(startY: number, translationY: number, maxHeight: number): number {
  "worklet";
  const next = startY + translationY;
  if (next < 0) {
    return rubberbandOffset(next, maxHeight);
  }
  return Math.min(next, maxHeight);
}

/**
 * Translates a content-container drag delta while in compact mode (0.6) so upward swipes
 * expand the sheet toward 0.9 without letting content drags pull the sheet below compactY.
 */
export function computeBodyExpandDragY(
  startY: number,
  translationY: number,
  compactY: number,
  maxHeight: number,
): number {
  "worklet";
  const next = startY + translationY;
  if (next < 0) {
    return rubberbandOffset(next, maxHeight);
  }
  return Math.min(next, compactY);
}

/**
 * Computes the footer translateY compensation so the footer stays pinned to the bottom edge
 * of the visible viewport across compact and expanded detents and slides down on dismiss.
 */
export function computeFooterCompensation(translateY: number, compactY: number): number {
  "worklet";
  if (compactY <= 0) return 0;
  const clamped = clampNumber(translateY, 0, compactY);
  return clamped === 0 ? 0 : -clamped;
}

/**
 * Resolves the target detent or dismissal state when the user releases a drag gesture.
 * Once expanded (0.9), the sheet never returns to compact (0.6) — it either stays expanded
 * or dismisses when pulled/flicked down from the top handle.
 */
export function resolveSheetSnapTarget({
  currentDetent,
  translateY,
  velocityY,
  compactY,
  maxHeight,
}: ResolveSheetSnapOptions): SheetSnapTarget {
  "worklet";
  const projectedY = translateY + projectVelocity(velocityY);
  const hasDistinctCompact = compactY > 12;

  if (!hasDistinctCompact || currentDetent === "expanded") {
    if (projectedY > maxHeight * 0.35 || translateY > maxHeight * 0.4 || velocityY > 950) {
      return "dismiss";
    }
    return "expanded";
  }

  const remainingToClose = Math.max(maxHeight - compactY, 1);
  const dismissProjectedThreshold = compactY + remainingToClose * 0.35;
  const dismissDistanceThreshold = compactY + remainingToClose * 0.45;

  if (projectedY < compactY * 0.65 || translateY < compactY * 0.55 || velocityY < -750) {
    return "expanded";
  }
  if (
    projectedY > dismissProjectedThreshold ||
    translateY > dismissDistanceThreshold ||
    velocityY > 1100
  ) {
    return "dismiss";
  }
  return "compact";
}
