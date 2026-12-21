import { act, cleanup, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ResumeContent } from "./ResumeContent";
import { ImageZoomProvider } from "../common/ImageZoomProvider";
import type { ResumeProfile } from "../../resume-data";
import {
  expectZoomPreview,
  hoverImage,
  setImageGeometry,
} from "../../test-fixtures/image-zoom";
import {
  installIntersectionObserverMock,
  observerFor,
} from "./resume-content.test-fixtures";

vi.mock("../../services/technology-icon-contrast", () => ({
  enhanceTechnologyIcon: vi.fn((src: string) =>
    Promise.resolve({ src, background: "#ffffff" }),
  ),
  SURFACE_BACKGROUNDS: { light: "#ffffff", dark: "#0d1b2d" },
}));

vi.mock("../../hooks/use-online-link-artwork", () => ({
  useOnlineLinkArtwork: () => ({
    isEnhancing: false,
    onOriginalError: () => {},
    onEnhancedError: () => {},
  }),
}));

const SECTION_IDS = ["experience", "education"];

const customProfile: ResumeProfile = {
  name: "Custom Developer",
  title: "Cloud Architect",
  summary: [
    {
      title: "Summary one",
      detail: "Custom summary bullet point 1",
      order_number: 1,
    },
    {
      title: "Summary two",
      detail: "Custom summary bullet point 2",
      order_number: 2,
    },
  ],
  details: {
    location: "Chiang Mai, Thailand",
    phoneLabel: "089-999-9999",
    email: "custom.dev@example.com",
    nationality: "Thai",
    birthDate: "1 January 2000",
  },
  links: [
    {
      label: "Custom Portfolio",
      url: "https://custom.portfolio.dev",
      logo: {
        src: "https://custom.portfolio.dev/logo.png",
        width: 32,
        height: 32,
        surface: "light",
      },
    },
  ],
  skills: [
    { name: "Rust", iconSrc: "https://example.com/rust.svg" },
    {
      name: "Distributed Systems",
      iconSrc: "https://example.com/distributed-systems.svg",
    },
    { name: "WebAssembly", iconSrc: "https://example.com/webassembly.svg" },
  ],
  experienceSummary: "Custom backend engineering experience.",
  experience: [
    {
      role: "Lead Engineer",
      company: "Acme Corp",
      companyLogo: {
        src: "https://acme.org/logo.png",
        width: 48,
        height: 48,
        surface: "light",
      },
      location: "Bangkok",
      period: "2023 - Present",
      employmentTypes: ["Full-time"],
      highlights: ["Spearheaded core platform rewrite"],
      technologies: ["Rust", "Kubernetes"],
    },
  ],
  education: {
    degree: "M.Sc. Computer Science",
    institution: "Tech University",
    institutionLogo: {
      src: "https://tech.edu/logo.png",
      width: 48,
      height: 48,
      surface: "light",
    },
    period: "2020 - 2022",
    gpax: "3.95",
    seniorProject: {
      name: "Distributed Consensus Engine",
      url: "https://github.com/example/engine",
    },
  },
};

function section(container: HTMLElement, id: string): HTMLElement {
  const element = container.querySelector<HTMLElement>(id);
  if (!element) throw new Error(`Missing section ${id}`);
  return element;
}

function deferredWrapper(container: HTMLElement, id: string): HTMLElement {
  let element = section(container, id);
  while (element.parentElement && element.parentElement !== container) {
    element = element.parentElement;
  }
  return element;
}

function isLoading(container: HTMLElement, id: string): boolean {
  return (
    section(container, id).closest("[data-resume-defer-placeholder]") !== null
  );
}

function renderContent() {
  const view = (renderAll: boolean) => (
    <ImageZoomProvider>
      <ResumeContent profile={customProfile} renderAll={renderAll} />
    </ImageZoomProvider>
  );
  const result = render(view(false));

  return {
    ...result,
    renderAll: () => {
      result.rerender(view(true));
    },
  };
}

async function expectLoaded(container: HTMLElement, ids = SECTION_IDS) {
  await waitFor(() => {
    for (const id of ids) {
      expect(isLoading(container, `#${id}`)).toBe(false);
    }
  });
}

async function renderLoadedContent() {
  const result = renderContent();
  await expectLoaded(result.container);
  return result;
}

function expectUniqueIds(container: HTMLElement) {
  const ids = Array.from(
    container.querySelectorAll("[id]"),
    (element) => element.id,
  );
  expect(new Set(ids).size).toBe(ids.length);
  for (const element of container.querySelectorAll("[aria-labelledby]")) {
    const headingId = element.getAttribute("aria-labelledby");
    if (!headingId) throw new Error("Missing heading ID");
    expect(container.querySelectorAll(`[id="${headingId}"]`)).toHaveLength(1);
  }
}

function expectTexts(element: HTMLElement, texts: readonly string[]) {
  for (const text of texts) {
    expect(element.textContent).toContain(text);
  }
}

function expectPlaceholder(
  container: HTMLElement,
  id: string,
  texts: readonly string[],
) {
  const placeholder = section(container, `#${id}`);
  expect(isLoading(container, `#${id}`)).toBe(true);
  expect(placeholder.hasAttribute("data-resume-section")).toBe(true);
  expectTexts(placeholder, texts);
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
  window.history.replaceState(null, "", "/");
});

describe("ResumeContent sections", () => {
  it("renders the hero, summaries, and core skills from the profile", async () => {
    const { container } = await renderLoadedContent();
    const hero = section(container, "#about");

    expect(hero.textContent).toContain("Custom Developer");
    expect(hero.textContent).toContain("Cloud Architect");
    expect(hero.textContent).toContain("Custom summary bullet point 1");
    expect(hero.textContent).toContain("Custom summary bullet point 2");
    expect(hero.textContent).toContain("Distributed Systems");
  });

  it("renders experience and education sections with custom profile data", async () => {
    const { container } = await renderLoadedContent();

    expect(section(container, "#experience").textContent).toContain(
      "Lead Engineer",
    );
    expect(section(container, "#experience").textContent).toContain(
      "Acme Corp",
    );
    expect(section(container, "#experience").textContent).toContain(
      customProfile.experienceSummary,
    );
    expect(section(container, "#education").textContent).toContain(
      "M.Sc. Computer Science",
    );
    expect(section(container, "#education").textContent).toContain("3.95");
  });

  it("previews logos from the images themselves without wrapper buttons", async () => {
    const { container } = await renderLoadedContent();
    const institutionLogo = section(container, "#education").querySelector(
      "img",
    );
    if (!institutionLogo) throw new Error("Missing institution logo");
    setImageGeometry(institutionLogo);

    hoverImage(institutionLogo);

    expectZoomPreview("Tech University", "https://tech.edu/logo.png");
    expect(institutionLogo.closest("button")).toBeNull();
  });

  it("renders all sections when IntersectionObserver is unavailable", async () => {
    vi.stubGlobal("IntersectionObserver", undefined);

    const { container } = await renderLoadedContent();

    expect(container.querySelector('[aria-busy="true"]')).toBeNull();
    expect(container.querySelectorAll("[data-resume-section]")).toHaveLength(2);
    expect(container.querySelectorAll(".resume-defer-target")).toHaveLength(2);
    expectUniqueIds(container);
  });
});

describe("ResumeContent deferred loading", () => {
  it("shows placeholders for Experience and Education before they intersect", () => {
    installIntersectionObserverMock();

    const { container } = renderContent();

    expectPlaceholder(container, "experience", [
      "Employment",
      "Loading experience timeline",
      "The employment history will appear when this section enters the viewport.",
    ]);
    expectPlaceholder(container, "education", [
      "Academic background",
      "Loading education",
      "Education details will appear when this section enters the viewport.",
    ]);
    expect(container.textContent).not.toContain("Lead Engineer");
    expectUniqueIds(container);
  });

  it("mounts Experience independently when its placeholder intersects", async () => {
    installIntersectionObserverMock();
    const { container } = renderContent();
    const experienceWrapper = deferredWrapper(container, "#experience");

    act(() => {
      observerFor(experienceWrapper).intersect(experienceWrapper);
    });

    await expectLoaded(container, ["experience"]);
    expect(experienceWrapper.textContent).toContain("Lead Engineer");
    expect(isLoading(container, "#education")).toBe(true);
    expectUniqueIds(container);
  });

  it("mounts Education independently when its placeholder intersects", async () => {
    installIntersectionObserverMock();
    const { container } = renderContent();
    const educationWrapper = deferredWrapper(container, "#education");

    act(() => {
      observerFor(educationWrapper).intersect(educationWrapper);
    });

    await expectLoaded(container, ["education"]);
    expectTexts(educationWrapper, ["M.Sc. Computer Science", "3.95"]);
    expect(isLoading(container, "#experience")).toBe(true);
    expectUniqueIds(container);
  });

  it("mounts a direct fragment target and scrolls to it", async () => {
    installIntersectionObserverMock();
    window.history.replaceState(null, "", "/#education");
    const scrollIntoView = vi.fn();
    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
      configurable: true,
      value: scrollIntoView,
    });

    const { container } = renderContent();

    await expectLoaded(container, ["education"]);
    expect(section(container, "#education").textContent).toContain(
      "M.Sc. Computer Science",
    );
    expect(scrollIntoView).toHaveBeenCalledOnce();
    expect(scrollIntoView.mock.contexts[0]).toBe(
      section(container, "#education"),
    );
  });

  it("mounts the target after a fragment change", async () => {
    installIntersectionObserverMock();
    const { container } = renderContent();

    window.history.replaceState(null, "", "#experience");
    act(() => {
      window.dispatchEvent(new Event("hashchange"));
    });

    await expectLoaded(container, ["experience"]);
    expect(section(container, "#experience").textContent).toContain(
      "Lead Engineer",
    );
    expect(isLoading(container, "#education")).toBe(true);
  });

  it("mounts every section when all sections must render", async () => {
    installIntersectionObserverMock();
    const view = renderContent();
    expect(isLoading(view.container, "#experience")).toBe(true);

    view.renderAll();

    await expectLoaded(view.container);
    expect(view.container.textContent).toContain("Lead Engineer");
    expect(view.container.textContent).toContain("M.Sc. Computer Science");
    expect(
      view.container.querySelectorAll("[data-resume-section]"),
    ).toHaveLength(2);
    expectUniqueIds(view.container);
  });
});
