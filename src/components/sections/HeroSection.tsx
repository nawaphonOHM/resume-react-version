import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useBangkokClock } from "../../hooks/use-bangkok-clock";
import { useHeroCarousel } from "../../hooks/use-hero-carousel";
import type { HeroCarouselTrackSlide } from "../../hooks/use-hero-carousel";
import type { CardShineSide } from "../../hooks/use-card-shine";
import { type ResumeProfile } from "../../resume-data";
import {
  calculateHeroCodePosition,
  calculateStatusLuminance,
  getHeroCodeAngularFrequency,
  getStatusColor,
  pickHeroClockTransition,
} from "../../status";
import { HeroIntroSlide } from "./hero/HeroIntroSlide";
import { HeroCarouselControls } from "./hero/HeroCarouselControls";
import { HeroControlsDock } from "./hero/HeroControlsDock";
import { HeroSummaryCard } from "./hero/HeroSummaryCard";

export interface HeroSectionProps {
  profile: ResumeProfile;
}

interface HeroMotion {
  unixStartSeconds: number;
  omega: number;
}

type HeroMotionProperties = Record<`--${string}`, string>;

function createHeroMotion(): HeroMotion {
  const now = new Date();
  return {
    unixStartSeconds: now.getTime() / 1000,
    omega: getHeroCodeAngularFrequency(now),
  };
}

function heroMotionProperties(
  motion: HeroMotion,
  elapsedSeconds: number,
): HeroMotionProperties {
  const { left, right } = calculateHeroCodePosition(
    motion.unixStartSeconds + elapsedSeconds,
    { omega: motion.omega },
  );

  return {
    "--status-dot-luminance": String(calculateStatusLuminance(elapsedSeconds)),
    "--hero-code-left-x": `${String(left.x)}%`,
    "--hero-code-left-y": `${String(left.y)}%`,
    "--hero-code-right-x": `${String(right.x)}%`,
    "--hero-code-right-y": `${String(right.y)}%`,
  };
}

function prefersReducedMotion(): boolean {
  return (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function startHeroAnimation(element: HTMLElement, motion: HeroMotion) {
  const startTimestamp = performance.now();
  let animationFrameId = 0;

  const animate = (currentTimestamp: number) => {
    const elapsedSeconds = (currentTimestamp - startTimestamp) / 1000;
    const properties = heroMotionProperties(motion, elapsedSeconds);
    for (const [name, value] of Object.entries(properties)) {
      element.style.setProperty(name, value);
    }
    animationFrameId = requestAnimationFrame(animate);
  };

  animationFrameId = requestAnimationFrame(animate);
  return () => {
    cancelAnimationFrame(animationFrameId);
  };
}

function useHeroMotion() {
  const sectionRef = useRef<HTMLElement>(null);
  const [motion] = useState(createHeroMotion);
  const [initialProperties] = useState(() => heroMotionProperties(motion, 0));

  useEffect(() => {
    const element = sectionRef.current;
    if (!element || prefersReducedMotion()) {
      return;
    }
    return startHeroAnimation(element, motion);
  }, [motion]);

  return { sectionRef, initialProperties };
}

interface HeroCarouselSlideProps {
  profile: ResumeProfile;
  trackSlide: HeroCarouselTrackSlide;
  trackIndex: number;
  activeIndex: number;
  bangkokTime: string;
  clockTransition: ReturnType<typeof pickHeroClockTransition>;
  isTickAlternate: boolean;
  shineSide: CardShineSide | null;
}

function getSlideAccessibleLabel(slide: number, summaryCount: number): string {
  const slideCount = summaryCount + 1;
  const position = `slide ${String(slide + 1)} of ${String(slideCount)}`;
  return slide === 0
    ? `Introduction, ${position}`
    : `Summary ${String(slide)} of ${String(summaryCount)}, ${position}`;
}

function getSlideTabLabelId(
  trackSlide: HeroCarouselTrackSlide,
  summaryCount: number,
): string | undefined {
  if (trackSlide.isClone || summaryCount === 0) return undefined;
  return `hero-carousel-tab-${String(trackSlide.slide)}`;
}

interface SlideAttributeOptions {
  trackSlide: HeroCarouselTrackSlide;
  trackIndex: number;
  activeIndex: number;
  summaryCount: number;
}

function getSlideAttributes({
  trackSlide,
  trackIndex,
  activeIndex,
  summaryCount,
}: SlideAttributeOptions) {
  const isActive = !trackSlide.isClone && trackSlide.slide === activeIndex;
  return {
    id: trackSlide.isClone
      ? undefined
      : `hero-slide-${String(trackSlide.slide)}`,
    role: trackSlide.isClone ? "group" : "tabpanel",
    "aria-label": getSlideAccessibleLabel(trackSlide.slide, summaryCount),
    "aria-labelledby": getSlideTabLabelId(trackSlide, summaryCount),
    "aria-hidden": !isActive,
    inert: isActive ? undefined : "true",
    "data-clone": String(trackSlide.isClone),
    "data-track-index": String(trackIndex),
  };
}

function HeroCarouselSlide({
  profile,
  trackSlide,
  trackIndex,
  activeIndex,
  bangkokTime,
  clockTransition,
  isTickAlternate,
  shineSide,
}: HeroCarouselSlideProps) {
  const isIntroduction = trackSlide.slide === 0;
  const slideAttributes = getSlideAttributes({
    trackSlide,
    trackIndex,
    activeIndex,
    summaryCount: profile.summary.length,
  });
  return (
    <div
      {...slideAttributes}
      className={`hero-slide ${isIntroduction ? "hero-slide--intro" : "hero-slide--summary"}`}
      aria-roledescription="slide"
    >
      {isIntroduction ? (
        <HeroIntroSlide
          profile={profile}
          bangkokTime={bangkokTime}
          clockTransition={clockTransition}
          isTickAlternate={isTickAlternate}
          isClone={trackSlide.isClone}
          shineSide={shineSide}
        />
      ) : (
        <HeroSummaryCard
          summary={profile.summary[trackSlide.slide - 1]}
          shineSide={shineSide}
        />
      )}
    </div>
  );
}

export function HeroSection({ profile }: HeroSectionProps) {
  const { bangkokTime, availabilityStatus, isTickAlternate } =
    useBangkokClock();
  const [clockTransition] = useState(pickHeroClockTransition);
  const { sectionRef, initialProperties } = useHeroMotion();
  const {
    trackSlides,
    activeIndex,
    trackPosition,
    isSnapping,
    isRunning,
    isPlaying,
    progress,
    select,
    setPlaying,
    peekShineSide,
    handlers,
    onTrackTransitionEnd,
  } = useHeroCarousel(profile.summary.length + 1);
  const style = {
    ...initialProperties,
    "--status-dot-color": getStatusColor(availabilityStatus),
  } as CSSProperties;
  const trackStyle = {
    "--hero-track-offset": `${String(-trackPosition * 100)}%`,
  } as CSSProperties;

  return (
    <section
      id="about"
      ref={sectionRef}
      className="hero-section"
      aria-label={`${profile.name} professional highlights`}
      aria-roledescription="carousel"
      style={style}
      {...handlers}
    >
      <div className="hero-carousel-viewport">
        <div
          className={`hero-carousel-track${isSnapping ? " is-snapping" : ""}`}
          style={trackStyle}
          aria-live={isRunning ? "off" : "polite"}
          aria-atomic="false"
          onTransitionEnd={onTrackTransitionEnd}
        >
          {trackSlides.map((trackSlide, trackIndex) => (
            <HeroCarouselSlide
              key={trackSlide.key}
              profile={profile}
              trackSlide={trackSlide}
              trackIndex={trackIndex}
              activeIndex={activeIndex}
              bangkokTime={bangkokTime}
              clockTransition={clockTransition}
              isTickAlternate={isTickAlternate}
              shineSide={peekShineSide(trackIndex)}
            />
          ))}
        </div>
      </div>
      <HeroControlsDock>
        <HeroCarouselControls
          summaryCount={profile.summary.length}
          activeIndex={activeIndex}
          progress={progress}
          isPlaying={isPlaying}
          onSelect={select}
          onPlayingChange={setPlaying}
        />
      </HeroControlsDock>
    </section>
  );
}
