import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ResumeSkill } from "../../../resume-data";
import { HeroCoreSkills } from "./HeroCoreSkills";

vi.mock("./HeroSkillIcon", () => ({
  HeroSkillIcon: ({ skill }: { skill: ResumeSkill }) => (
    <img alt="" src={skill.iconSrc} />
  ),
}));

const skills: ResumeSkill[] = [
  { name: "Spring Boot", iconSrc: "spring.svg" },
  { name: "Kafka", iconSrc: "kafka.svg" },
  { name: "Redis", iconSrc: "redis.svg" },
];

afterEach(() => {
  cleanup();
});

describe("HeroCoreSkills", () => {
  it("renders the labelled skill group in profile order", () => {
    const { container } = render(<HeroCoreSkills skills={skills} />);

    expect(
      screen
        .getByRole("group", { name: "Core skills" })
        .getAttribute("aria-label"),
    ).toBe("Core skills");
    expect(
      Array.from(
        container.querySelectorAll(".hero-core-skills__item span"),
        (item) => item.textContent,
      ),
    ).toEqual(["Spring Boot", "Kafka", "Redis"]);
  });

  it("does not render a group when no skills exist", () => {
    render(<HeroCoreSkills skills={[]} />);

    expect(screen.queryByRole("group", { name: "Core skills" })).toBeNull();
  });
});
