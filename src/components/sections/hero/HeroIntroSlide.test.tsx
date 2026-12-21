import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { resumeProfile } from "../../../test-fixtures/resume-profile";
import { HeroIntroSlide } from "./HeroIntroSlide";

vi.mock("./HeroCoreSkills", () => ({
  HeroCoreSkills: () => <div role="group" aria-label="Core skills" />,
}));

function renderIntro(isClone = false) {
  return render(
    <HeroIntroSlide
      profile={resumeProfile}
      bangkokTime="2026-11-16 00:20:30"
      clockTransition="slide-fade"
      isTickAlternate
      isClone={isClone}
    />,
  );
}

afterEach(() => {
  cleanup();
});

describe("HeroIntroSlide", () => {
  it("renders the profile intro, location, clock, and core skills", () => {
    const { container } = renderIntro();

    expect(
      screen.getByRole("heading", { level: 1, name: resumeProfile.name }).id,
    ).toBe("hero-title");
    expect(container.querySelector(".hero-role")?.textContent).toBe(
      resumeProfile.title,
    );
    expect(container.querySelector(".hero-kicker")?.textContent).toBe(
      `${resumeProfile.title} · ${resumeProfile.details.location}`,
    );
    expect(container.querySelector("time")?.textContent).toBe(
      "2026-11-16 00:20:30",
    );
    expect(screen.getByRole("group", { name: "Core skills" })).toBeDefined();
  });

  it("keeps the reference actions and avoids a duplicate clone title id", () => {
    const { container } = renderIntro(true);

    expect(container.querySelector("h1")?.hasAttribute("id")).toBe(false);
    expect(
      screen.getByRole("link", { name: "Get in touch" }).getAttribute("href"),
    ).toBe(`mailto:${resumeProfile.details.email}`);
    expect(
      screen
        .getByRole("link", { name: "View experience" })
        .getAttribute("href"),
    ).toBe("#experience");
    expect(container.querySelectorAll(".hero-actions a")).toHaveLength(2);
  });
});
