import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { OnlineLinkArtwork } from "../../../hooks/use-online-link-artwork";
import type { ResumeSkill } from "../../../resume-data";
import { HeroSkillIcon } from "./HeroSkillIcon";

const { useArtwork } = vi.hoisted(() => ({ useArtwork: vi.fn() }));

vi.mock("../../../hooks/use-online-link-artwork", () => ({
  useOnlineLinkArtwork: useArtwork,
}));

vi.mock("../../../hooks/use-theme", () => ({
  useTheme: () => ({ theme: "dark" }),
}));

const skill: ResumeSkill = {
  name: "React",
  iconSrc: "https://example.test/react.svg",
};
const callbacks = {
  onOriginalError: vi.fn(),
  onEnhancedError: vi.fn(),
};

function renderIcon(artwork?: OnlineLinkArtwork) {
  useArtwork.mockReturnValue({ artwork, ...callbacks });
  return render(<HeroSkillIcon skill={skill} />);
}

afterEach(() => {
  cleanup();
  useArtwork.mockReset();
  callbacks.onOriginalError.mockReset();
  callbacks.onEnhancedError.mockReset();
});

describe("HeroSkillIcon", () => {
  it("keeps the original source while artwork is unresolved", () => {
    const { container } = renderIcon();
    const icon = container.querySelector("img");

    expect(icon?.getAttribute("src")).toBe(skill.iconSrc);
    expect(icon?.style.backgroundColor).toBe("rgb(255, 255, 255)");
    expect(icon?.getAttribute("alt")).toBe("");
    expect(useArtwork).toHaveBeenCalledWith({
      src: skill.iconSrc,
      width: 24,
      height: 24,
      surface: "dark",
    });
  });

  it("uses the safe traced asset when processing succeeds", () => {
    const { container } = renderIcon({
      original: {
        src: "data:image/png;base64,processed",
        width: 24,
        height: 24,
        surface: "dark",
      },
      originalSurface: "#0d1b2d",
      enhancedSurface: "#112233",
      svgSrc: "data:image/svg+xml,safe",
    });

    expect(container.querySelector("img")?.getAttribute("src")).toBe(
      "data:image/svg+xml,safe",
    );
  });

  it("delegates traced-image errors to the shared fallback path", () => {
    const { container } = renderIcon({
      original: {
        src: "data:image/png;base64,processed",
        width: 24,
        height: 24,
        surface: "dark",
      },
      originalSurface: "#0d1b2d",
      enhancedSurface: "#112233",
      svgSrc: "data:image/svg+xml,safe",
    });
    fireEvent.error(screen.getByAltText(""));

    expect(callbacks.onEnhancedError).toHaveBeenCalledOnce();
    expect(container.querySelector("img")?.getAttribute("src")).toBeDefined();
  });

  it("keeps the original source on a white surface after processing fails", () => {
    const { container } = renderIcon({
      original: { src: skill.iconSrc, width: 24, height: 24, surface: "dark" },
      originalSurface: "#0d1b2d",
      enhancedSurface: "#0d1b2d",
      enhancementFailed: true,
    });
    const icon = container.querySelector("img");

    expect(icon?.getAttribute("src")).toBe(skill.iconSrc);
    expect(icon?.style.backgroundColor).toBe("rgb(255, 255, 255)");
  });
});
