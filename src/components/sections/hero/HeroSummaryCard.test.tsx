import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { HeroSummaryCard } from "./HeroSummaryCard";

afterEach(() => {
  cleanup();
});

describe("HeroSummaryCard", () => {
  it("shows a zero-padded order label, title, and detail", () => {
    const { container } = render(
      <HeroSummaryCard
        summary={{
          title: "Reliable backend systems",
          detail: "Built APIs and event-driven services.",
          order_number: 1,
        }}
      />,
    );

    expect(
      container.querySelector(".hero-summary-card__order")?.textContent,
    ).toBe("01");
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Reliable backend systems",
      }).textContent,
    ).toBe("Reliable backend systems");
    expect(
      container.querySelector(".hero-summary-card__detail")?.textContent,
    ).toBe("Built APIs and event-driven services.");
  });
});
