import "../test-fixtures/match-media";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  resetMatchMedia,
  setMediaQueryMatches,
} from "../test-fixtures/match-media";
import {
  useHeroCarousel,
  type UseHeroCarouselOptions,
} from "./use-hero-carousel";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
type CarouselState = ReturnType<typeof useHeroCarousel>;

function renderCarousel(
  slideCount: number,
  options: UseHeroCarouselOptions = {},
) {
  const stateRef: { current?: CarouselState } = {};
  function TestCarousel() {
    const carousel = useHeroCarousel(slideCount, options);
    stateRef.current = carousel;
    return (
      <div data-testid="carousel" {...carousel.handlers}>
        <div
          data-testid="track"
          onTransitionEnd={carousel.onTrackTransitionEnd}
        >
          <button type="button">First control</button>
          <button type="button">Second control</button>
        </div>
      </div>
    );
  }
  const view = render(<TestCarousel />);
  function state() {
    if (!stateRef.current) throw new Error("Carousel was not rendered");
    return stateRef.current;
  }
  return { ...view, state };
}

function advance(milliseconds: number) {
  act(() => {
    vi.advanceTimersByTime(milliseconds);
  });
}

function changeReducedMotion(matches: boolean) {
  act(() => {
    setMediaQueryMatches(REDUCED_MOTION_QUERY, matches);
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  resetMatchMedia();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  resetMatchMedia();
});

describe("useHeroCarousel track", () => {
  it("creates two cyclic clones at each edge around the logical slides", () => {
    const { state } = renderCarousel(5);

    expect(state().leadingCloneCount).toBe(2);
    expect(state().trackSlides).toHaveLength(9);
    expect(state().trackSlides.map(({ slide }) => slide)).toEqual([
      3, 4, 0, 1, 2, 3, 4, 0, 1,
    ]);
    expect(state().trackSlides.filter(({ isClone }) => isClone)).toHaveLength(
      4,
    );
    expect(state().trackPosition).toBe(2);
  });

  it("keeps zero-summary and one-summary carousels loopable without redundant slides", () => {
    const empty = renderCarousel(1);
    expect(empty.state().trackSlides).toHaveLength(1);
    expect(empty.state().leadingCloneCount).toBe(0);
    empty.unmount();

    const single = renderCarousel(2);
    expect(single.state().trackSlides.map(({ slide }) => slide)).toEqual([
      0, 1, 0, 1, 0, 1,
    ]);
  });
});

describe("useHeroCarousel timing and pause behavior", () => {
  it("updates progress every 100 ms and advances after nine seconds", () => {
    const { state } = renderCarousel(3);

    expect(state().isRunning).toBe(true);
    advance(900);
    expect(state().progress).toBeCloseTo(0.1);
    advance(8100);
    expect(state().activeIndex).toBe(1);
    expect(state().progress).toBe(0);
  });

  it("pauses on hover and resumes the remaining progress on pointer leave", () => {
    const { state } = renderCarousel(3);
    advance(3000);
    fireEvent.pointerEnter(screen.getByTestId("carousel"));
    expect(state().isRunning).toBe(false);

    advance(5000);
    expect(state().activeIndex).toBe(0);
    expect(state().progress).toBeCloseTo(1 / 3);

    fireEvent.pointerLeave(screen.getByTestId("carousel"));
    advance(6000);
    expect(state().activeIndex).toBe(1);
  });

  it("pauses while focus remains within and resumes after focus leaves", () => {
    const { state } = renderCarousel(3);
    const buttons = screen.getAllByRole("button");
    fireEvent.focus(buttons[0]);
    advance(9000);
    expect(state().activeIndex).toBe(0);

    fireEvent.blur(buttons[0], { relatedTarget: buttons[1] });
    expect(state().isRunning).toBe(false);
    fireEvent.blur(buttons[1], { relatedTarget: null });
    advance(9000);
    expect(state().activeIndex).toBe(1);
  });

  it("stops when playback is disabled", () => {
    const { state } = renderCarousel(3);
    act(() => {
      state().setPlaying(false);
    });
    advance(9000);

    expect(state().isPlaying).toBe(false);
    expect(state().isRunning).toBe(false);
    expect(state().activeIndex).toBe(0);
  });

  it("does not autoplay when reduced motion is preferred or enabled later", () => {
    changeReducedMotion(true);
    const reduced = renderCarousel(3);
    expect(reduced.state().isReducedMotion).toBe(true);
    expect(reduced.state().isRunning).toBe(false);
    advance(9000);
    expect(reduced.state().activeIndex).toBe(0);
  });

  it("stops advancing when reduced motion is enabled after mount", () => {
    const running = renderCarousel(3);
    changeReducedMotion(true);
    advance(9000);
    expect(running.state().isRunning).toBe(false);
    expect(running.state().activeIndex).toBe(0);
  });
});

describe("useHeroCarousel wrapping", () => {
  it("wraps the last slide forward through an edge clone, then snaps to the intro", () => {
    const { state } = renderCarousel(3);
    act(() => {
      state().select(2);
    });
    act(() => {
      state().select(0);
    });

    expect(state().activeIndex).toBe(0);
    expect(state().trackPosition).toBe(5);
    fireEvent.transitionEnd(screen.getByTestId("track"), {
      propertyName: "transform",
    });
    expect(state().trackPosition).toBe(2);
  });

  it("wraps backwards through the leading clone and reports inner peek sides", () => {
    const { state } = renderCarousel(4);
    act(() => {
      state().select(3);
    });

    expect(state().trackPosition).toBe(1);
    expect(state().peekShineSide(0)).toBe("right");
    expect(state().peekShineSide(1)).toBeNull();
    expect(state().peekShineSide(2)).toBe("left");
    fireEvent.transitionEnd(screen.getByTestId("track"), {
      propertyName: "transform",
    });
    expect(state().trackPosition).toBe(5);
  });

  it("snaps directly without wrapping animation under reduced motion", () => {
    changeReducedMotion(true);
    const { state } = renderCarousel(3);
    act(() => {
      state().select(2);
    });
    act(() => {
      state().select(0);
    });

    expect(state().trackPosition).toBe(2);
    expect(state().activeIndex).toBe(0);
  });

  it("snaps a pending wrap when reduced motion is enabled mid-transition", () => {
    const { state } = renderCarousel(3);
    act(() => {
      state().select(2);
    });
    act(() => {
      state().select(0);
    });
    expect(state().trackPosition).toBe(5);

    changeReducedMotion(true);
    advance(20);

    expect(state().isReducedMotion).toBe(true);
    expect(state().trackPosition).toBe(2);
    expect(state().activeIndex).toBe(0);
  });
});
