import Button from "@jetbrains/ring-ui-built/components/button/button";
import { ControlsHeight } from "@jetbrains/ring-ui-built/components/global/controls-height";
import Tab from "@jetbrains/ring-ui-built/components/tabs/tab";
import Tabs from "@jetbrains/ring-ui-built/components/tabs/dumb-tabs";
import type { CSSProperties } from "react";
import { pauseIcon, playArrowIcon } from "../../common/material-icons";

export interface HeroCarouselControlsProps {
  summaryCount: number;
  activeIndex: number;
  progress: number;
  isPlaying: boolean;
  onSelect: (slideIndex: number) => void;
  onPlayingChange: (isPlaying: boolean) => void;
}

interface HeroCarouselDotStyle extends CSSProperties {
  "--hero-carousel-progress": string;
}

function getSlideLabel(slideIndex: number, summaryCount: number): string {
  return slideIndex === 0
    ? "Show introduction"
    : `Show summary ${String(slideIndex)} of ${String(summaryCount)}`;
}

function getSlideProgress(
  slideIndex: number,
  activeIndex: number,
  progress: number,
): string {
  if (slideIndex < activeIndex) return "100%";
  if (slideIndex > activeIndex) return "0%";
  return `${String(Math.round(progress * 100))}%`;
}

export function HeroCarouselControls({
  summaryCount,
  activeIndex,
  progress,
  isPlaying,
  onSelect,
  onPlayingChange,
}: HeroCarouselControlsProps) {
  if (summaryCount === 0) return null;

  return (
    <div
      className="hero-carousel-controls"
      role="group"
      aria-label="Carousel controls"
    >
      <div
        className="hero-carousel-tablist"
        role="tablist"
        aria-label="Choose a slide"
      >
        <Tabs
          className="hero-carousel-tabs"
          titleContainerClassName="hero-carousel-tab-list"
          selected={String(activeIndex)}
          onSelect={(key) => {
            onSelect(Number(key));
          }}
        >
          {Array.from({ length: summaryCount + 1 }, (_, slideIndex) => {
            const key = String(slideIndex);
            const tabId = `hero-carousel-tab-${key}`;
            const panelId = `hero-slide-${key}`;
            const isSelected = slideIndex === activeIndex;
            const dotStyle: HeroCarouselDotStyle = {
              "--hero-carousel-progress": getSlideProgress(
                slideIndex,
                activeIndex,
                progress,
              ),
            };

            return (
              <Tab
                key={key}
                id={key}
                title={
                  <span
                    className="hero-carousel-dot"
                    aria-hidden="true"
                    style={dotStyle}
                  />
                }
                titleProps={{
                  id: tabId,
                  role: "tab",
                  "aria-label": getSlideLabel(slideIndex, summaryCount),
                  "aria-controls": panelId,
                  "aria-selected": isSelected,
                  tabIndex: isSelected ? 0 : -1,
                  className: `hero-carousel-tab${isSelected ? " hero-carousel-tab--selected" : ""}`,
                }}
              />
            );
          })}
        </Tabs>
      </div>
      <Button
        className="hero-carousel-playback"
        height={ControlsHeight.M}
        inline
        transparent
        icon={isPlaying ? pauseIcon : playArrowIcon}
        aria-label={isPlaying ? "Pause carousel" : "Play carousel"}
        aria-pressed={isPlaying}
        onClick={() => {
          onPlayingChange(!isPlaying);
        }}
      />
    </div>
  );
}
