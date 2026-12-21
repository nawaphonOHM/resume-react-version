import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FocusEventHandler,
  type MutableRefObject,
  type PointerEventHandler,
  type TransitionEventHandler,
} from "react";
import type { UseHeroCarouselOptions } from "./use-hero-carousel";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const DEFAULT_AUTO_ADVANCE_MS = 9000;
const DEFAULT_TICK_MS = 100;
const DEFAULT_EDGE_CLONES = 2;

export interface HeroCarouselTrackSlide {
  key: string;
  slide: number;
  isClone: boolean;
}

export interface HeroCarouselHandlers {
  onPointerEnter: PointerEventHandler<HTMLElement>;
  onPointerLeave: PointerEventHandler<HTMLElement>;
  onFocus: FocusEventHandler<HTMLElement>;
  onBlur: FocusEventHandler<HTMLElement>;
}

interface CarouselConfig {
  count: number;
  autoAdvanceMs: number;
  tickMs: number;
  leadingCloneCount: number;
}

interface TrackState {
  count: number;
  leadingCloneCount: number;
  activeIndex: number;
  trackPosition: number;
  isSnapping: boolean;
  pendingWrap: "forward" | "backward" | null;
}

interface PlaybackOptions {
  count: number;
  isReducedMotion: boolean;
  isHovered: boolean;
  isFocusWithin: boolean;
}

interface ProgressOptions {
  count: number;
  autoAdvanceMs: number;
  tickMs: number;
  isRunning: boolean;
  selectNextRef: MutableRefObject<() => void>;
}

interface TrackOptions {
  count: number;
  leadingCloneCount: number;
  isReducedMotion: boolean;
  resetProgress: () => void;
}

function boundedPositiveInteger(value: number, fallback: number): number {
  return Number.isFinite(value) ? Math.max(1, Math.floor(value)) : fallback;
}

export function normalizeCarouselConfig(
  slideCount: number,
  options: UseHeroCarouselOptions,
): CarouselConfig {
  const count = Number.isFinite(slideCount)
    ? Math.max(0, Math.floor(slideCount))
    : 0;
  const edgeClones = Number.isFinite(options.edgeClones)
    ? Math.max(0, Math.floor(options.edgeClones ?? DEFAULT_EDGE_CLONES))
    : DEFAULT_EDGE_CLONES;
  return {
    count,
    autoAdvanceMs: boundedPositiveInteger(
      options.autoAdvanceMs ?? DEFAULT_AUTO_ADVANCE_MS,
      DEFAULT_AUTO_ADVANCE_MS,
    ),
    tickMs: boundedPositiveInteger(
      options.tickMs ?? DEFAULT_TICK_MS,
      DEFAULT_TICK_MS,
    ),
    leadingCloneCount: count > 1 ? edgeClones : 0,
  };
}

function wrapIndex(index: number, count: number): number {
  return ((index % count) + count) % count;
}

function createTrackSlides(
  count: number,
  leadingCloneCount: number,
): HeroCarouselTrackSlide[] {
  const slides = Array.from({ length: count }, (_, slide) => ({
    key: `slide-${String(slide)}`,
    slide,
    isClone: false,
  }));
  if (leadingCloneCount === 0) return slides;
  const leading = Array.from({ length: leadingCloneCount }, (_, clone) => {
    const slide = wrapIndex(clone - leadingCloneCount, count);
    return {
      key: `leading-clone-${String(clone)}-${String(slide)}`,
      slide,
      isClone: true,
    };
  });
  const trailing = Array.from({ length: leadingCloneCount }, (_, clone) => {
    const slide = wrapIndex(clone, count);
    return {
      key: `trailing-clone-${String(clone)}-${String(slide)}`,
      slide,
      isClone: true,
    };
  });
  return [...leading, ...slides, ...trailing];
}

function createInitialTrackState(
  count: number,
  leadingCloneCount: number,
): TrackState {
  return {
    count,
    leadingCloneCount,
    activeIndex: 0,
    trackPosition: leadingCloneCount,
    isSnapping: false,
    pendingWrap: null,
  };
}

function wrapsForward(state: TrackState, nextIndex: number): boolean {
  return (
    state.count > 1 && state.activeIndex === state.count - 1 && nextIndex === 0
  );
}

function wrapsBackward(state: TrackState, nextIndex: number): boolean {
  return (
    state.count > 1 && state.activeIndex === 0 && nextIndex === state.count - 1
  );
}

function createSelectedTrackState(
  state: TrackState,
  requestedIndex: number,
  isReducedMotion: boolean,
): TrackState {
  const nextIndex = Math.min(Math.max(0, requestedIndex), state.count - 1);
  const base = { ...state, activeIndex: nextIndex, isSnapping: false };
  if (isReducedMotion) {
    return {
      ...base,
      trackPosition: state.leadingCloneCount + nextIndex,
      isSnapping: true,
      pendingWrap: null,
    };
  }
  if (wrapsForward(state, nextIndex)) {
    return {
      ...base,
      trackPosition: state.leadingCloneCount + state.count,
      pendingWrap: "forward",
    };
  }
  if (wrapsBackward(state, nextIndex)) {
    return {
      ...base,
      trackPosition: state.leadingCloneCount - 1,
      pendingWrap: "backward",
    };
  }
  return {
    ...base,
    trackPosition: state.leadingCloneCount + nextIndex,
    pendingWrap: null,
  };
}

function getReducedMotionPreference(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia(REDUCED_MOTION_QUERY).matches
  );
}

export function useReducedMotionPreference(): boolean {
  const [isReducedMotion, setIsReducedMotion] = useState(
    getReducedMotionPreference,
  );
  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const query = window.matchMedia(REDUCED_MOTION_QUERY);
    const handleChange = (event: MediaQueryListEvent) => {
      setIsReducedMotion(event.matches);
    };
    query.addEventListener("change", handleChange);
    return () => {
      query.removeEventListener("change", handleChange);
    };
  }, []);
  return isReducedMotion;
}

export function useCarouselInteraction() {
  const [isHovered, setIsHovered] = useState(false);
  const [isFocusWithin, setIsFocusWithin] = useState(false);
  const onBlur: FocusEventHandler<HTMLElement> = useCallback((event) => {
    if (
      event.relatedTarget instanceof Node &&
      event.currentTarget.contains(event.relatedTarget)
    ) {
      return;
    }
    setIsFocusWithin(false);
  }, []);
  const handlers: HeroCarouselHandlers = {
    onPointerEnter: () => {
      setIsHovered(true);
    },
    onPointerLeave: () => {
      setIsHovered(false);
    },
    onFocus: () => {
      setIsFocusWithin(true);
    },
    onBlur,
  };
  return { isHovered, isFocusWithin, handlers };
}

export function useCarouselPlayback({
  count,
  isReducedMotion,
  isHovered,
  isFocusWithin,
}: PlaybackOptions) {
  const [isPlaying, setIsPlaying] = useState(() => !isReducedMotion);
  const isRunning =
    isPlaying && !isReducedMotion && !isHovered && !isFocusWithin && count > 1;
  return { isPlaying, isRunning, setPlaying: setIsPlaying };
}

export function useCarouselProgress({
  count,
  autoAdvanceMs,
  tickMs,
  isRunning,
  selectNextRef,
}: ProgressOptions) {
  const elapsedRef = useRef(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const reset = useCallback(() => {
    elapsedRef.current = 0;
    setElapsedMs(0);
  }, []);
  useEffect(() => {
    if (!isRunning || count <= 1) return;
    const timer = window.setInterval(() => {
      const nextElapsed = Math.min(elapsedRef.current + tickMs, autoAdvanceMs);
      elapsedRef.current = nextElapsed;
      setElapsedMs(nextElapsed);
      if (nextElapsed >= autoAdvanceMs) {
        selectNextRef.current();
      }
    }, tickMs);
    return () => {
      window.clearInterval(timer);
    };
  }, [autoAdvanceMs, count, isRunning, selectNextRef, tickMs]);
  return { progress: elapsedMs / autoAdvanceMs, reset };
}

export function useCarouselTrack({
  count,
  leadingCloneCount,
  isReducedMotion,
  resetProgress,
}: TrackOptions) {
  const [storedTrackState, setStoredTrackState] = useState(() =>
    createInitialTrackState(count, leadingCloneCount),
  );
  const trackState =
    storedTrackState.count === count &&
    storedTrackState.leadingCloneCount === leadingCloneCount
      ? storedTrackState
      : createInitialTrackState(count, leadingCloneCount);
  const resetSnapOnNextFrame = useCallback(() => {
    window.requestAnimationFrame(() => {
      setStoredTrackState((state) => ({ ...state, isSnapping: false }));
    });
  }, []);
  useEffect(() => {
    if (!isReducedMotion || trackState.pendingWrap === null) return;
    const frame = window.requestAnimationFrame(() => {
      setStoredTrackState({
        ...trackState,
        trackPosition: leadingCloneCount + trackState.activeIndex,
        isSnapping: false,
        pendingWrap: null,
      });
    });
    return () => {
      window.cancelAnimationFrame(frame);
    };
  }, [isReducedMotion, leadingCloneCount, trackState]);
  const select = useCallback(
    (requestedIndex: number) => {
      if (count === 0) return;
      setStoredTrackState(
        createSelectedTrackState(trackState, requestedIndex, isReducedMotion),
      );
      resetProgress();
      if (isReducedMotion) resetSnapOnNextFrame();
    },
    [count, isReducedMotion, resetProgress, resetSnapOnNextFrame, trackState],
  );
  const advance = useCallback(() => {
    if (count === 0) return;
    select((trackState.activeIndex + 1) % count);
  }, [count, select, trackState.activeIndex]);
  const onTrackTransitionEnd: TransitionEventHandler<HTMLElement> = useCallback(
    (event) => {
      if (
        event.target !== event.currentTarget ||
        event.propertyName !== "transform" ||
        trackState.pendingWrap === null
      ) {
        return;
      }
      setStoredTrackState({
        ...trackState,
        trackPosition: leadingCloneCount + trackState.activeIndex,
        isSnapping: true,
        pendingWrap: null,
      });
      resetSnapOnNextFrame();
    },
    [leadingCloneCount, resetSnapOnNextFrame, trackState],
  );
  const trackSlides = useMemo(
    () => createTrackSlides(count, leadingCloneCount),
    [count, leadingCloneCount],
  );
  const peekShineSide = useCallback(
    (trackIndex: number): "left" | "right" | null => {
      if (trackIndex === trackState.trackPosition) return null;
      return trackIndex < trackState.trackPosition ? "right" : "left";
    },
    [trackState.trackPosition],
  );
  return {
    trackSlides,
    activeIndex: trackState.activeIndex,
    trackPosition: trackState.trackPosition,
    leadingCloneCount,
    isSnapping: trackState.isSnapping,
    select,
    advance,
    peekShineSide,
    onTrackTransitionEnd,
  };
}
