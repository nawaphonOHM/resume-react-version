import Button from "@jetbrains/ring-ui-built/components/button/button";
import { ControlsHeight } from "@jetbrains/ring-ui-built/components/global/controls-height";
import type { ResumeProfile } from "../../../resume-data";
import {
  arrowDownwardIcon,
  mailIcon,
  resizeIcon,
} from "../../common/material-icons";
import type { HeroClockTransition } from "../../../status";
import {
  useCardShine,
  type CardShineSide,
} from "../../../hooks/use-card-shine";
import { HeroCoreSkills } from "./HeroCoreSkills";
import { HeroVisual } from "./HeroVisual";

const HERO_INTRODUCTION =
  "Building reliable APIs, data integrations, event-driven workflows, and responsive interfaces for financial and business systems.";
const ACTION_ICON_SIZE = 18;
const getInTouchIcon = resizeIcon(mailIcon, ACTION_ICON_SIZE);
const viewExperienceIcon = resizeIcon(arrowDownwardIcon, ACTION_ICON_SIZE);

export interface HeroIntroSlideProps {
  profile: ResumeProfile;
  bangkokTime: string;
  clockTransition: HeroClockTransition;
  isTickAlternate: boolean;
  isClone?: boolean;
  shineSide?: CardShineSide | null;
}

function clockClassName(
  transition: HeroClockTransition,
  isTickAlternate: boolean,
): string {
  const tick = isTickAlternate ? "a" : "b";
  return `hero-clock hero-clock--${transition} hero-clock-tick-${tick}`;
}

function HeroActions({ email }: { email: string }) {
  return (
    <div className="hero-actions flex flex-wrap gap-3">
      <Button
        primary
        inline={false}
        height={ControlsHeight.L}
        href={`mailto:${email}`}
        icon={getInTouchIcon}
      >
        Get in touch
      </Button>
      <Button
        transparent
        inline={false}
        height={ControlsHeight.L}
        href="#experience"
        icon={viewExperienceIcon}
      >
        View experience
      </Button>
    </div>
  );
}

export function HeroIntroSlide({
  profile,
  bangkokTime,
  clockTransition,
  isTickAlternate,
  isClone = false,
  shineSide,
}: HeroIntroSlideProps) {
  const shine = useCardShine(shineSide);
  return (
    <div
      className="hero-intro-layout hero-card-shine hero-card-shine--dark"
      onPointerEnter={shine.onPointerEnter}
      onPointerLeave={shine.onPointerLeave}
      data-card-shine-active={String(shine.isActive)}
      style={shine.style}
    >
      <div className="hero-copy">
        <p className="hero-kicker">
          <span className="status-dot" aria-hidden="true" />
          <span className="hero-kicker-copy">
            {`${profile.title} · ${profile.details.location}`}
          </span>
        </p>
        <p className="hero-kicker">
          <span className="hero-kicker-copy">
            UTC+7 ·{" "}
            <time className={clockClassName(clockTransition, isTickAlternate)}>
              {bangkokTime}
            </time>
          </span>
        </p>
        <h1 id={isClone ? undefined : "hero-title"} className="hero-title">
          {profile.name}
        </h1>
        <p className="hero-role">{profile.title}</p>
        <p className="hero-introduction">{HERO_INTRODUCTION}</p>
        <HeroCoreSkills skills={profile.skills} />
        <HeroActions email={profile.details.email} />
      </div>
      <HeroVisual />
    </div>
  );
}
