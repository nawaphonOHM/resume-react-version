import { lazy } from "react";
import type { ResumeProfile } from "../../resume-data";
import { HeroSection } from "../sections/HeroSection";
import { DeferredSection, type DeferredPlaceholder } from "./DeferredSection";

const ExperienceSection = lazy(async () => {
  const module = await import("../sections/ExperienceSection");
  return { default: module.ExperienceSection };
});

const EducationSection = lazy(async () => {
  const module = await import("../sections/EducationSection");
  return { default: module.EducationSection };
});

const EXPERIENCE_PLACEHOLDERS: readonly DeferredPlaceholder[] = [
  {
    id: "experience",
    kicker: "Employment",
    loadingTitle: "Loading experience timeline",
    loadingText:
      "The employment history will appear when this section enters the viewport.",
    errorTitle: "Experience timeline unavailable",
  },
];

const EDUCATION_PLACEHOLDERS: readonly DeferredPlaceholder[] = [
  {
    id: "education",
    kicker: "Academic background",
    loadingTitle: "Loading education",
    loadingText:
      "Education details will appear when this section enters the viewport.",
    errorTitle: "Education unavailable",
  },
];

export interface ResumeContentProps {
  profile: ResumeProfile;
  renderAll: boolean;
}

export function ResumeContent({ profile, renderAll }: ResumeContentProps) {
  return (
    <>
      <HeroSection profile={profile} />

      <DeferredSection
        placeholders={EXPERIENCE_PLACEHOLDERS}
        renderAll={renderAll}
      >
        <ExperienceSection
          experience={profile.experience}
          experienceSummary={profile.experienceSummary}
        />
      </DeferredSection>

      <DeferredSection
        placeholders={EDUCATION_PLACEHOLDERS}
        renderAll={renderAll}
      >
        <EducationSection education={profile.education} />
      </DeferredSection>
    </>
  );
}
