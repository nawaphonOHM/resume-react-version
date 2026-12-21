import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { HeroVisual } from "./HeroVisual";

afterEach(() => {
  cleanup();
});

function getVisualText(visual: HTMLElement, className: string) {
  return visual.querySelector(`.${className}`)?.textContent ?? null;
}

describe("HeroVisual", () => {
  it("renders the orbit and code badges as decorative artwork", () => {
    const { container } = render(<HeroVisual />);
    const visual = container.querySelector<HTMLElement>(".hero-visual");
    if (!visual) throw new Error("Hero visual was not rendered");

    expect(visual.getAttribute("aria-hidden")).toBe("true");
    expect(visual.querySelectorAll(".hero-orbit")).toHaveLength(2);
    expect(getVisualText(visual, "hero-monogram")).toBe("NI");
    expect(getVisualText(visual, "hero-code-left")).toBe("</>");
    expect(getVisualText(visual, "hero-code-right")).toBe("{ }");
  });
});
