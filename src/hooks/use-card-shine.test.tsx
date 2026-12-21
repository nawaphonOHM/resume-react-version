import "../test-fixtures/match-media";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  resetMatchMedia,
  setMediaQueryMatches,
} from "../test-fixtures/match-media";
import { useCardShine, type CardShineSide } from "./use-card-shine";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function renderShine(side?: CardShineSide) {
  function ShineCard() {
    const shine = useCardShine(side);
    return (
      <div
        className="shine-test-card"
        onPointerEnter={shine.onPointerEnter}
        onPointerLeave={shine.onPointerLeave}
        data-card-shine-active={String(shine.isActive)}
        style={shine.style}
      />
    );
  }
  return render(<ShineCard />);
}

function getStyleValue(container: HTMLElement, property: string): string {
  const card = container.querySelector<HTMLElement>(".shine-test-card");
  if (!card) throw new Error("Shine card was not rendered");
  return card.style.getPropertyValue(property);
}

function getCard(container: HTMLElement): HTMLElement {
  const card = container.querySelector<HTMLElement>(".shine-test-card");
  if (!card) throw new Error("Shine card was not rendered");
  return card;
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  resetMatchMedia();
});

describe("useCardShine", () => {
  it.each([
    { side: "left", random: 0, angle: "115deg", position: "top left" },
    { side: "left", random: 0.99, angle: "65deg", position: "bottom left" },
    { side: "right", random: 0, angle: "245deg", position: "top right" },
    { side: "right", random: 0.99, angle: "295deg", position: "bottom right" },
  ] as const)(
    "selects the $position corner for a mouse",
    ({ side, random, angle, position }) => {
      vi.spyOn(Math, "random").mockReturnValue(random);
      const { container } = renderShine(side);
      const card = getCard(container);
      fireEvent.pointerEnter(card, { pointerType: "mouse" });

      expect(getStyleValue(container, "--card-shine-angle")).toBe(angle);
      expect(getStyleValue(container, "--card-shine-position")).toBe(position);
      expect(
        container
          .querySelector(".shine-test-card")
          ?.getAttribute("data-card-shine-active"),
      ).toBe("true");
    },
  );

  it("supports pen input and ignores touch input", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    const { container } = renderShine();
    const card = getCard(container);
    fireEvent.pointerEnter(card, { pointerType: "touch" });
    expect(getStyleValue(container, "--card-shine-angle")).toBe("");
    expect(card.getAttribute("data-card-shine-active")).toBe("false");
    fireEvent.pointerEnter(card, { pointerType: "pen" });
    expect(getStyleValue(container, "--card-shine-angle")).toBe("115deg");
    fireEvent.pointerLeave(card, { pointerType: "pen" });
    expect(card.getAttribute("data-card-shine-active")).toBe("false");
  });

  it("does not select a shine corner under reduced motion", () => {
    setMediaQueryMatches(REDUCED_MOTION_QUERY, true);
    const { container } = renderShine();
    const card = getCard(container);
    fireEvent.pointerEnter(card, { pointerType: "mouse" });

    expect(getStyleValue(container, "--card-shine-angle")).toBe("");
  });
});
