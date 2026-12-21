import {
  resetMatchMedia,
  setMediaQueryMatches,
} from "../../test-fixtures/match-media";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ResumeLink } from "../../resume-data";
import {
  Header,
  RESUME_NAVIGATION_DESKTOP_QUERY,
  type HeaderProps,
} from "./Header";

const SECTION_LABELS = ["About", "Experience", "Education"];

function createProps(overrides: Partial<HeaderProps> = {}): HeaderProps {
  return {
    activeSection: "experience",
    links: [],
    theme: "light",
    onToggleTheme: vi.fn(),
    downloadAvailable: true,
    downloadPending: false,
    downloadControlLabel: "Download résumé as PDF",
    downloadControlText: "Download PDF",
    onDownloadRequest: vi.fn(),
    ...overrides,
  };
}

function renderHeader(overrides: Partial<HeaderProps> = {}) {
  const props = createProps(overrides);
  const view = render(<Header {...props} />);
  return { props, ...view };
}

function getButton(name: string): HTMLButtonElement {
  return screen.getByRole<HTMLButtonElement>("button", { name });
}

function glyphOf(button: HTMLElement): string {
  return button.querySelector("svg")?.innerHTML ?? "";
}

function openMobileMenu(): HTMLElement {
  fireEvent.click(getButton("Open section menu"));
  return screen.getByRole("grid", { name: "Section menu" });
}

function menuLabels(menu: HTMLElement): (string | null)[] {
  return Array.from(
    menu.querySelectorAll("[data-test=ring-list-item-label]"),
    (label) => label.textContent,
  );
}

function menuDownloadItem(menu: HTMLElement): HTMLButtonElement {
  const item = within(menu).getByText("Download PDF").closest("button");
  if (!item) throw new Error("Download menu item was not rendered");
  return item;
}

function expectOnlineLinkAnchors(nav: HTMLElement, links: ResumeLink[]) {
  const anchors = within(nav).getAllByRole("link");
  expect(anchors).toHaveLength(links.length);
  expect(anchors.map((anchor) => anchor.getAttribute("href"))).toEqual(
    links.map(({ url }) => url),
  );
  expect(anchors.map((anchor) => anchor.getAttribute("target"))).toEqual(
    links.map(() => "_blank"),
  );
  expect(anchors.map((anchor) => anchor.getAttribute("rel"))).toEqual(
    links.map(() => "noopener noreferrer"),
  );
  expect(anchors.map((anchor) => anchor.getAttribute("aria-label"))).toEqual(
    links.map(({ label }) => label),
  );
}

function setDesktopViewport() {
  setMediaQueryMatches(RESUME_NAVIGATION_DESKTOP_QUERY, true);
}

afterEach(() => {
  cleanup();
  resetMatchMedia();
});

describe("Header toolbar", () => {
  it("provides the skip link and the static brand mark", () => {
    renderHeader();

    expect(
      screen
        .getByRole("link", { name: "Skip to main content" })
        .getAttribute("href"),
    ).toBe("#main-content");

    const brand = screen.getByRole("link", { name: "Go to About section" });
    expect(brand.getAttribute("href")).toBe("#about");
    expect(brand.textContent).toBe("NI");
  });

  it("lists the three résumé sections and marks the active one", () => {
    setDesktopViewport();
    renderHeader();

    const links = within(
      screen.getByRole("navigation", { name: "Portfolio sections" }),
    ).getAllByRole("link");

    expect(links.map((link) => link.textContent)).toEqual(SECTION_LABELS);
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "#about",
      "#experience",
      "#education",
    ]);
    expect(links.map((link) => link.getAttribute("aria-current"))).toEqual([
      null,
      "location",
      null,
    ]);
  });

  it("renders online links in the toolbar and print list", () => {
    const links: ResumeLink[] = [
      { label: "GitHub", url: "https://github.com/example" },
      { label: "Portfolio", url: "https://example.test/portfolio" },
    ];
    const { container } = renderHeader({ links });
    const nav = screen.getByRole("navigation", { name: "Online links" });
    expectOnlineLinkAnchors(nav, links);

    const printList = container.querySelector(".print-online-links");
    expect(printList?.querySelector("h2")?.textContent).toBe("Online");
    expect(
      Array.from(printList?.querySelectorAll("li") ?? [], (item) =>
        item.textContent.trim(),
      ),
    ).toEqual(links.map(({ label, url }) => `${label}: ${url}`));
  });

  it("renders no online link sections when links are empty", () => {
    const { container } = renderHeader();

    expect(screen.queryByRole("navigation", { name: "Online links" })).toBe(
      null,
    );
    expect(container.querySelector(".print-online-links")).toBeNull();
  });

  it("offers no print control", () => {
    renderHeader();

    expect(screen.queryByRole("button", { name: /print/i })).toBeNull();
    expect(screen.queryByText("Print")).toBeNull();
  });
});

describe("Header theme control", () => {
  it("names and shows the theme it will switch to", () => {
    const { rerender, props } = renderHeader({ theme: "light" });
    const darkGlyph = glyphOf(getButton("Switch to dark theme"));

    rerender(<Header {...props} theme="dark" />);
    const lightButton = getButton("Switch to light theme");

    expect(glyphOf(lightButton)).not.toBe(darkGlyph);
    expect(lightButton.hasAttribute("aria-pressed")).toBe(false);
    expect(screen.queryByRole("button", { name: "Switch to dark theme" })).toBe(
      null,
    );
  });

  it("requests a theme toggle", () => {
    const { props } = renderHeader();

    fireEvent.click(getButton("Switch to dark theme"));

    expect(props.onToggleTheme).toHaveBeenCalledOnce();
  });
});

describe("Header responsive navigation", () => {
  it("renders desktop section links and download button at 48rem and wider", () => {
    setDesktopViewport();
    renderHeader();

    expect(
      screen.getByRole("navigation", { name: "Portfolio sections" }),
    ).toBeDefined();
    expect(getButton("Download résumé as PDF")).toBeDefined();
    expect(
      screen.queryByRole("button", { name: "Open section menu" }),
    ).toBeNull();
  });

  it("renders only the mobile menu below 48rem", () => {
    renderHeader();

    expect(getButton("Open section menu")).toBeDefined();
    expect(
      screen.queryByRole("navigation", { name: "Portfolio sections" }),
    ).toBeNull();
    expect(
      screen.queryByRole("button", { name: "Download résumé as PDF" }),
    ).toBeNull();
  });
});

describe("Header download control", () => {
  beforeEach(() => {
    setDesktopViewport();
  });
  it("requests a download from the icon button", () => {
    const { props } = renderHeader();
    const button = getButton("Download résumé as PDF");

    fireEvent.click(button);

    expect(button.textContent).toBe("");
    expect(button.disabled).toBe(false);
    expect(button.getAttribute("aria-busy")).toBe("false");
    expect(props.onDownloadRequest).toHaveBeenCalledOnce();
  });

  it("switches to the download-off icon only when the PDF is unavailable", () => {
    const { rerender, props } = renderHeader({ downloadAvailable: true });
    const availableGlyph = glyphOf(getButton("Download résumé as PDF"));

    rerender(<Header {...props} downloadAvailable={null} />);
    expect(glyphOf(getButton("Download résumé as PDF"))).toBe(availableGlyph);

    rerender(<Header {...props} downloadAvailable={false} />);
    expect(glyphOf(getButton("Download résumé as PDF"))).not.toBe(
      availableGlyph,
    );
  });

  it("is busy and disabled while a download is pending", () => {
    const { props } = renderHeader({
      downloadPending: true,
      downloadControlLabel: "Downloading résumé PDF (42%)",
    });
    const button = getButton("Downloading résumé PDF (42%)");

    fireEvent.click(button);

    expect(button.disabled).toBe(true);
    expect(button.getAttribute("aria-busy")).toBe("true");
    expect(props.onDownloadRequest).not.toHaveBeenCalled();
  });
});

describe("Header mobile menu", () => {
  it("stays closed until the menu control is used", () => {
    renderHeader();

    const control = getButton("Open section menu");

    expect(control.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("grid", { name: "Section menu" })).toBeNull();
  });

  it("lists the sections, a separator and the download action", () => {
    renderHeader();

    const menu = openMobileMenu();
    const links = within(menu).getAllByRole("link");

    expect(getButton("Open section menu").getAttribute("aria-expanded")).toBe(
      "true",
    );
    expect(menuLabels(menu)).toEqual([...SECTION_LABELS, "Download PDF"]);
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "#about",
      "#experience",
      "#education",
    ]);
    expect(
      links.filter((link) => link.getAttribute("aria-current") === "location"),
    ).toEqual([links[1]]);
    expect(
      menu.querySelectorAll("[data-test~=ring-list-separator]"),
    ).toHaveLength(1);
  });

  it("requests a download from the menu", () => {
    const { props } = renderHeader();

    fireEvent.click(menuDownloadItem(openMobileMenu()));

    expect(props.onDownloadRequest).toHaveBeenCalledOnce();
  });

  it("shows the state text and blocks the action while pending", () => {
    const { props } = renderHeader({
      downloadPending: true,
      downloadControlText: "Downloading PDF…",
    });

    const menu = openMobileMenu();
    const item = within(menu).getByText("Downloading PDF…").closest("button");
    if (item) fireEvent.click(item);

    expect(item?.disabled).toBe(true);
    expect(props.onDownloadRequest).not.toHaveBeenCalled();
  });
});
