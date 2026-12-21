import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HeroCarouselControls } from "./HeroCarouselControls";

afterEach(() => {
  cleanup();
});

describe("HeroCarouselControls", () => {
  it("labels tabs, links them to panels, and shows the active progress", () => {
    const { container } = render(
      <HeroCarouselControls
        summaryCount={3}
        activeIndex={2}
        progress={0.25}
        isPlaying
        onSelect={vi.fn()}
        onPlayingChange={vi.fn()}
      />,
    );
    const activeTab = screen.getByRole("tab", { name: "Show summary 2 of 3" });
    const dot = activeTab.querySelector(".hero-carousel-dot");

    expect(
      screen.getByRole("tab", { name: "Show introduction" }),
    ).toBeDefined();
    expect(activeTab.getAttribute("aria-controls")).toBe("hero-slide-2");
    expect(activeTab.getAttribute("aria-selected")).toBe("true");
    expect(dot?.getAttribute("style")).toContain(
      "--hero-carousel-progress: 25%",
    );
    expect(container.querySelectorAll('[role="tab"]')).toHaveLength(4);
  });

  it("selects a slide and reports play/pause state accessibly", () => {
    const onSelect = vi.fn();
    const onPlayingChange = vi.fn();
    render(
      <HeroCarouselControls
        summaryCount={2}
        activeIndex={0}
        progress={0}
        isPlaying={false}
        onSelect={onSelect}
        onPlayingChange={onPlayingChange}
      />,
    );

    fireEvent.click(screen.getByRole("tab", { name: "Show summary 2 of 2" }));
    expect(onSelect).toHaveBeenCalledWith(2);
    const playback = screen.getByRole("button", { name: "Play carousel" });
    expect(playback.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(playback);
    expect(onPlayingChange).toHaveBeenCalledWith(true);
  });

  it("omits controls when the résumé has no summaries", () => {
    render(
      <HeroCarouselControls
        summaryCount={0}
        activeIndex={0}
        progress={0}
        isPlaying={false}
        onSelect={vi.fn()}
        onPlayingChange={vi.fn()}
      />,
    );

    expect(
      screen.queryByRole("group", { name: "Carousel controls" }),
    ).toBeNull();
  });
});
