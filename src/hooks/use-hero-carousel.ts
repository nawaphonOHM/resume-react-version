import { useRef } from "react";
import {
  normalizeCarouselConfig,
  useCarouselInteraction,
  useCarouselPlayback,
  useCarouselProgress,
  useCarouselTrack,
  useReducedMotionPreference,
} from "./hero-carousel-internals";

export interface UseHeroCarouselOptions {
  autoAdvanceMs?: number;
  tickMs?: number;
  edgeClones?: number;
}

export type {
  HeroCarouselHandlers,
  HeroCarouselTrackSlide,
} from "./hero-carousel-internals";

export function useHeroCarousel(
  slideCount: number,
  options: UseHeroCarouselOptions = {},
) {
  const config = normalizeCarouselConfig(slideCount, options);
  const isReducedMotion = useReducedMotionPreference();
  const interaction = useCarouselInteraction();
  const playback = useCarouselPlayback({
    count: config.count,
    isReducedMotion,
    isHovered: interaction.isHovered,
    isFocusWithin: interaction.isFocusWithin,
  });
  const selectNextRef = useRef<() => void>(() => {});
  const progress = useCarouselProgress({
    ...config,
    isRunning: playback.isRunning,
    selectNextRef,
  });
  const track = useCarouselTrack({
    count: config.count,
    leadingCloneCount: config.leadingCloneCount,
    isReducedMotion,
    resetProgress: progress.reset,
  });
  const { advance, ...carouselTrack } = track;
  selectNextRef.current = advance;
  return {
    ...carouselTrack,
    ...playback,
    isReducedMotion,
    progress: progress.progress,
    handlers: interaction.handlers,
  };
}
