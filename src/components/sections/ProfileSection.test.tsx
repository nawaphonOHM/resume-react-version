import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { resumeProfile } from "../../test-fixtures/resume-profile";
import { ProfileSection } from "./ProfileSection";

const { details } = resumeProfile;

function renderProfile() {
  return render(<ProfileSection details={details} />);
}

afterEach(() => {
  cleanup();
});

describe("ProfileSection details", () => {
  it("is the profile anchor labelled by its heading", () => {
    const { container } = renderProfile();
    const section = container.querySelector("section");
    const heading = screen.getByRole("heading", {
      level: 2,
      name: "Profile details",
    });

    expect(section?.id).toBe("profile");
    expect(section?.hasAttribute("data-resume-section")).toBe(true);
    expect(section?.getAttribute("aria-labelledby")).toBe(heading.id);
    expect(container.querySelector(".section-kicker")?.textContent).toBe(
      "Public details",
    );
    expect(container.querySelector(".section-lead")?.textContent).toBe(
      "Public contact and personal details from the résumé, with the phone number kept private.",
    );
  });

  it("renders a single details card with a decorative glyph avatar", () => {
    const { container } = renderProfile();
    const cards = container.querySelectorAll(".profile-card");
    const header = container.querySelector(".profile-card-header");

    expect(cards).toHaveLength(1);
    expect(cards[0].parentElement?.className).toBe("mt-10 max-w-3xl");
    expect(header?.querySelector(".profile-card-title")?.textContent).toBe(
      "Profile details",
    );
    expect(header?.querySelector(".profile-card-subtitle")?.textContent).toBe(
      "Public résumé information",
    );
    expect(
      header?.querySelector('.profile-card-avatar[aria-hidden="true"] svg'),
    ).not.toBeNull();
    expect(screen.queryByText("Online")).toBeNull();
  });

  it("lists the public details as a definition list", () => {
    const { container } = renderProfile();
    const rows = Array.from(container.querySelectorAll("dl > div"), (row) => [
      row.querySelector("dt")?.textContent,
      row.querySelector("dd")?.textContent,
    ]);

    expect(rows).toEqual([
      ["Location", details.location],
      ["Phone", details.phoneLabel],
      ["Email", details.email],
      ["Nationality", details.nationality],
      ["Date of birth", details.birthDate],
    ]);
  });

  it("links only the email address to a mail composer", () => {
    renderProfile();

    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(
      screen.getByRole("link", { name: details.email }).getAttribute("href"),
    ).toBe(`mailto:${details.email}`);
  });
});
