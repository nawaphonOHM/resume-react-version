import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { OnlineLinkArtwork } from "../../hooks/use-online-link-artwork";
import type { ResumeLink } from "../../resume-data";
import { OnlineLinkIcon } from "./OnlineLinkIcon";

const { mockUseOnlineLinkArtwork } = vi.hoisted(() => ({
  mockUseOnlineLinkArtwork: vi.fn(),
}));

vi.mock("../../hooks/use-online-link-artwork", () => ({
  useOnlineLinkArtwork: mockUseOnlineLinkArtwork,
}));

vi.mock("@jetbrains/ring-ui-built/components/tooltip/tooltip", () => ({
  default: ({
    title,
    popupProps,
    children,
  }: {
    title: string;
    popupProps?: { directions?: string[] };
    children: ReactNode;
  }) => (
    <span
      data-tooltip={title}
      data-tooltip-directions={popupProps?.directions?.join(",")}
    >
      {children}
    </span>
  ),
}));

const logo = {
  src: "https://example.test/github.svg",
  width: 24,
  height: 24,
  surface: "dark" as const,
};
const link: ResumeLink = {
  label: "GitHub",
  url: "https://github.com/example",
  logo,
};
const artwork: OnlineLinkArtwork = {
  original: { ...logo, src: "data:image/png;base64,contrast" },
  originalSurface: "#0d1b2d",
  enhancedSurface: "#102030",
  svgSrc: "data:image/svg+xml;charset=utf-8,%3Csvg%2F%3E",
};

const onOriginalError = vi.fn();
const onEnhancedError = vi.fn();

function getImage(container: HTMLElement, className: string) {
  const image = container.querySelector(`.${className}`);
  if (!(image instanceof HTMLImageElement)) {
    throw new Error(`Missing image with class ${className}`);
  }
  return image;
}

function expectFrameSurfaces(anchor: HTMLElement, expected: OnlineLinkArtwork) {
  const frame = anchor.querySelector<HTMLElement>(".online-link-icon__frame");
  expect(frame?.style.getPropertyValue("--online-link-original-surface")).toBe(
    expected.originalSurface,
  );
  expect(frame?.style.getPropertyValue("--online-link-enhanced-surface")).toBe(
    expected.enhancedSurface,
  );
}

function setArtworkHook(options?: {
  artwork?: OnlineLinkArtwork;
  isEnhancing?: boolean;
}) {
  mockUseOnlineLinkArtwork.mockReturnValue({
    artwork: options?.artwork,
    isEnhancing: options?.isEnhancing ?? false,
    onOriginalError,
    onEnhancedError,
  });
}

describe("OnlineLinkIcon", () => {
  afterEach(cleanup);

  beforeEach(() => {
    mockUseOnlineLinkArtwork.mockReset();
    onOriginalError.mockReset();
    onEnhancedError.mockReset();
    setArtworkHook();
  });

  it("renders an accessible external link and GitHub modifier", () => {
    render(<OnlineLinkIcon link={link} />);
    const anchor = screen.getByRole("link", { name: "GitHub" });

    expect(anchor.getAttribute("href")).toBe(link.url);
    expect(anchor.getAttribute("target")).toBe("_blank");
    expect(anchor.getAttribute("rel")).toBe("noopener noreferrer");
    expect(anchor.classList.contains("online-link-icon--github")).toBe(true);
  });

  it("shows the original while busy and exposes aria-busy", () => {
    setArtworkHook({ isEnhancing: true });
    render(<OnlineLinkIcon link={link} />);
    const anchor = screen.getByRole("link", { name: "GitHub" });

    expect(anchor.getAttribute("aria-busy")).toBe("true");
    expect(anchor.querySelector(".online-link-icon__spinner")).not.toBeNull();
    expect(anchor.querySelector("img")?.getAttribute("src")).toBe(logo.src);
  });

  it("shows the traced SVG with the contrast image available on hover", () => {
    setArtworkHook({ artwork });
    render(<OnlineLinkIcon link={link} />);
    const anchor = screen.getByRole("link", { name: "GitHub" });
    const images = anchor.querySelectorAll("img");
    expect(images).toHaveLength(2);
    expect(
      getImage(anchor, "online-link-icon__image--original").getAttribute("src"),
    ).toBe(artwork.original.src);
    expect(
      getImage(anchor, "online-link-icon__image--enhanced").getAttribute("src"),
    ).toBe(artwork.svgSrc);
    expectFrameSurfaces(anchor, artwork);
    expect(anchor.getAttribute("aria-busy")).toBeNull();
  });

  it("uses the generic glyph when there is no logo", () => {
    setArtworkHook();
    render(
      <OnlineLinkIcon
        link={{ label: "Portfolio", url: "https://example.test" }}
      />,
    );

    expect(
      screen.getByRole("link", { name: "Portfolio" }).querySelector("svg"),
    ).not.toBeNull();
    expect(
      screen.getByRole("link", { name: "Portfolio" }).querySelector("img"),
    ).toBeNull();
  });

  it("forwards image failures to the hook", () => {
    setArtworkHook({ artwork });
    render(<OnlineLinkIcon link={link} />);
    const anchor = screen.getByRole("link", { name: "GitHub" });
    fireEvent.error(getImage(anchor, "online-link-icon__image--original"));
    fireEvent.error(getImage(anchor, "online-link-icon__image--enhanced"));
    expect(onOriginalError).toHaveBeenCalledOnce();
    expect(onEnhancedError).toHaveBeenCalledOnce();
  });

  it("provides a tooltip below the icon", () => {
    const { container } = render(<OnlineLinkIcon link={link} />);

    const tooltip = container.querySelector("[data-tooltip]");
    expect(tooltip?.getAttribute("data-tooltip")).toBe(
      "Open GitHub in a new tab",
    );
    expect(tooltip?.getAttribute("data-tooltip-directions")).toBe(
      "BOTTOM_CENTER",
    );
  });
});
