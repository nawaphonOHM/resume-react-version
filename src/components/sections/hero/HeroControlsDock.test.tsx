import "../../../test-fixtures/match-media";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  installIntersectionObserverMock,
  observerFor,
} from "../../layout/resume-content.test-fixtures";
import { HeroControlsDock } from "./HeroControlsDock";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function dock(container: HTMLElement): HTMLElement {
  const element = container.querySelector<HTMLElement>(".hero-controls-dock");
  if (!element) throw new Error("Hero controls dock was not rendered");
  return element;
}

function anchor(container: HTMLElement): HTMLElement {
  const element = container.querySelector<HTMLElement>(
    ".hero-controls-dock__anchor",
  );
  if (!element) throw new Error("Hero controls anchor was not rendered");
  return element;
}

function setIntersecting(target: HTMLElement, isIntersecting: boolean) {
  act(() => {
    observerFor(target).intersect(target, isIntersecting);
  });
}

describe("HeroControlsDock", () => {
  it("floats while its anchor is outside the viewport", () => {
    installIntersectionObserverMock();
    const { container } = render(
      <HeroControlsDock>
        <button type="button">Controls</button>
      </HeroControlsDock>,
    );
    const dockElement = dock(container);
    const dockAnchor = anchor(container);

    expect(dockElement.getAttribute("data-floating")).toBe("false");
    setIntersecting(dockAnchor, true);
    expect(dockElement.getAttribute("data-floating")).toBe("false");
    setIntersecting(dockAnchor, false);
    expect(dockElement.getAttribute("data-floating")).toBe("true");
  });
});
