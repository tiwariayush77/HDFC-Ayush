export type TourPlacement = 'top' | 'bottom' | 'left' | 'right' | 'center';

export interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface ViewportSize {
  width: number;
  height: number;
}

export interface CardSize {
  width: number;
  height: number;
}

export interface TourLayoutInput {
  targetRect: RectBox | null;
  cardSize: CardSize;
  viewport: ViewportSize;
  topInset?: number;
  bottomInset?: number;
  preferredPlacement?: 'top' | 'bottom' | 'auto';
  padding?: number;
  gap?: number;
  edgeMargin?: number;
}

export interface TourLayoutResult {
  spotlightRect: RectBox | null;
  placement: TourPlacement;
  cardLeft: number;
  cardTop: number;
  cardWidth: number;
  cardMaxHeight: number;
}

const DEFAULT_PADDING = 5;
const DEFAULT_GAP = 10;
const DEFAULT_EDGE_MARGIN = 10;
const MAX_STACKED_CARD_WIDTH = 406;
const MAX_SIDE_CARD_WIDTH = 340;
const MIN_SIDE_CARD_WIDTH = 276;
const MIN_READABLE_HEIGHT = 200;

function clamp(value: number, min: number, max: number): number {
  if (max <= min) return min;
  return Math.max(min, Math.min(max, value));
}

function normalizeSpotlight(
  targetRect: RectBox,
  viewport: ViewportSize,
  padding: number
): RectBox {
  const minEdge = 4;
  const top = Math.max(minEdge, targetRect.top - padding);
  const left = Math.max(minEdge, targetRect.left - padding);
  const right = Math.min(viewport.width - minEdge, targetRect.left + targetRect.width + padding);
  const bottom = Math.min(
    viewport.height - minEdge,
    targetRect.top + targetRect.height + padding
  );

  return {
    top: Math.round(top),
    left: Math.round(left),
    width: Math.max(0, Math.round(right - left)),
    height: Math.max(0, Math.round(bottom - top)),
  };
}

/**
 * Computes spotlight and floating tour card geometry strictly from measured
 * viewport, target, bottom-chrome, and natural card dimensions.
 * Contains zero step-ID or screen-type special cases.
 */
export function computeTourLayout({
  targetRect,
  cardSize,
  viewport,
  topInset = 0,
  bottomInset = 0,
  preferredPlacement = 'auto',
  padding = DEFAULT_PADDING,
  gap = DEFAULT_GAP,
  edgeMargin = DEFAULT_EDGE_MARGIN,
}: TourLayoutInput): TourLayoutResult {
  const effectiveTopInset = topInset > 0 ? topInset + 8 : edgeMargin;
  const safeTop = Math.min(effectiveTopInset, Math.max(edgeMargin, Math.floor(viewport.height * 0.32)));
  const safeLeft = edgeMargin;
  const safeRight = Math.max(safeLeft + 200, viewport.width - edgeMargin);
  const effectiveBottomInset = bottomInset > 0 ? bottomInset + 8 : edgeMargin;
  const safeBottom = Math.max(safeTop + 160, viewport.height - effectiveBottomInset);

  const availableW = Math.max(200, safeRight - safeLeft);
  const availableH = Math.max(160, safeBottom - safeTop);
  const stackedWidth = Math.min(MAX_STACKED_CARD_WIDTH, availableW);
  const desiredH = Math.max(140, Math.min(availableH, Math.ceil(cardSize.height || 220)));

  // Fallback centered card when no measurable target exists
  if (!targetRect || targetRect.width <= 0 || targetRect.height <= 0) {
    const cardMaxHeight = Math.min(availableH, Math.max(MIN_READABLE_HEIGHT, availableH));
    const effectiveH = Math.min(desiredH, cardMaxHeight);
    return {
      spotlightRect: null,
      placement: 'center',
      cardLeft: Math.round(safeLeft + (availableW - stackedWidth) / 2),
      cardTop: Math.round(
        clamp(safeTop + (availableH - effectiveH) / 2, safeTop, safeBottom - effectiveH)
      ),
      cardWidth: Math.round(stackedWidth),
      cardMaxHeight: Math.round(cardMaxHeight),
    };
  }

  const spotlight = normalizeSpotlight(targetRect, viewport, padding);
  const targetCenterX = spotlight.left + spotlight.width / 2;
  const targetCenterY = spotlight.top + spotlight.height / 2;

  const spaceAbove = Math.max(0, spotlight.top - gap - safeTop);
  const spaceBelow = Math.max(0, safeBottom - (spotlight.top + spotlight.height + gap));
  const spaceLeft = Math.max(0, spotlight.left - gap - safeLeft);
  const spaceRight = Math.max(0, safeRight - (spotlight.left + spotlight.width + gap));

  // On wide viewports, side placement can safely span the full vertical height
  // (beside the centered 430px column, it never overlaps sticky top headers).
  if (spaceRight >= MIN_SIDE_CARD_WIDTH || spaceLeft >= MIN_SIDE_CARD_WIDTH) {
    const useRight = spaceRight >= spaceLeft;
    const sideSpace = useRight ? spaceRight : spaceLeft;
    const sideWidth = Math.round(
      Math.min(MAX_SIDE_CARD_WIDTH, Math.max(MIN_SIDE_CARD_WIDTH, sideSpace))
    );
    const sideSafeTop = edgeMargin;
    const sideAvailableH = Math.max(160, safeBottom - sideSafeTop);
    const sideMaxHeight = Math.round(sideAvailableH);
    const effectiveH = Math.min(desiredH, sideMaxHeight);
    const cardLeft = useRight
      ? spotlight.left + spotlight.width + gap
      : spotlight.left - gap - sideWidth;
    const idealTop = targetCenterY - effectiveH / 2;
    const cardTop = clamp(idealTop, sideSafeTop, Math.max(sideSafeTop, safeBottom - effectiveH));

    return {
      spotlightRect: spotlight,
      placement: useRight ? 'right' : 'left',
      cardLeft: Math.round(clamp(cardLeft, safeLeft, safeRight - sideWidth)),
      cardTop: Math.round(cardTop),
      cardWidth: sideWidth,
      cardMaxHeight: sideMaxHeight,
    };
  }

  // Stacked vertical placement (mobile & compact tablet widths)
  const cardLeft = Math.round(
    clamp(targetCenterX - stackedWidth / 2, safeLeft, safeRight - stackedWidth)
  );

  const aboveFits = spaceAbove >= desiredH;
  const belowFits = spaceBelow >= desiredH;

  let chosenSide: 'top' | 'bottom';
  if (aboveFits && belowFits) {
    if (preferredPlacement === 'top') {
      chosenSide = 'top';
    } else if (preferredPlacement === 'bottom') {
      chosenSide = 'bottom';
    } else {
      chosenSide = spaceBelow >= spaceAbove ? 'bottom' : 'top';
    }
  } else if (aboveFits) {
    chosenSide = 'top';
  } else if (belowFits) {
    chosenSide = 'bottom';
  } else if (preferredPlacement === 'bottom' && spaceBelow >= Math.min(130, availableH * 0.35)) {
    chosenSide = 'bottom';
  } else if (preferredPlacement === 'top' && spaceAbove >= Math.min(130, availableH * 0.35)) {
    chosenSide = 'top';
  } else {
    chosenSide = spaceBelow >= spaceAbove ? 'bottom' : 'top';
  }

  const chosenSpace = chosenSide === 'top' ? spaceAbove : spaceBelow;
  const minUsableH = Math.min(MIN_READABLE_HEIGHT, availableH);
  const canStayNonOverlapping = chosenSpace >= Math.min(desiredH, Math.max(140, chosenSpace));
  const strictlyNonOverlapping = chosenSpace >= desiredH;

  const cardMaxHeight = Math.round(
    strictlyNonOverlapping
      ? Math.min(availableH, Math.max(minUsableH, chosenSpace))
      : preferredPlacement === 'bottom' && chosenSide === 'bottom'
        ? Math.min(availableH, Math.max(desiredH, Math.min(minUsableH, chosenSpace || minUsableH)))
        : canStayNonOverlapping && chosenSpace >= 140
          ? Math.min(availableH, chosenSpace)
          : Math.min(availableH, Math.max(minUsableH, Math.round(availableH * 0.45)))
  );

  const effectiveH = Math.min(desiredH, cardMaxHeight);

  let cardTop: number;
  if (chosenSide === 'top') {
    const idealTop = canStayNonOverlapping
      ? spotlight.top - gap - effectiveH
      : safeTop;
    cardTop = clamp(idealTop, safeTop, Math.max(safeTop, safeBottom - effectiveH));
  } else {
    const idealTop = canStayNonOverlapping
      ? spotlight.top + spotlight.height + gap
      : safeBottom - effectiveH;
    cardTop = clamp(idealTop, safeTop, Math.max(safeTop, safeBottom - effectiveH));
  }

  return {
    spotlightRect: spotlight,
    placement: chosenSide,
    cardLeft,
    cardTop: Math.round(cardTop),
    cardWidth: Math.round(stackedWidth),
    cardMaxHeight,
  };
}
