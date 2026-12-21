import type { ResumeSkill } from "../../../resume-data";
import { HeroSkillIcon } from "./HeroSkillIcon";

export interface HeroCoreSkillsProps {
  skills: readonly ResumeSkill[];
}

export function HeroCoreSkills({ skills }: HeroCoreSkillsProps) {
  if (skills.length === 0) return null;

  return (
    <div className="hero-core-skills" role="group" aria-label="Core skills">
      <ul className="hero-core-skills__list">
        {skills.map((skill) => (
          <li className="hero-core-skills__item" key={skill.name}>
            <HeroSkillIcon skill={skill} />
            <span>{skill.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
