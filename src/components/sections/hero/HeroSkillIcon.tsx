import type { ImageAsset, ResumeSkill } from "../../../resume-data";
import {
  useOnlineLinkArtwork,
  type OnlineLinkArtwork,
} from "../../../hooks/use-online-link-artwork";
import { useTheme } from "../../../hooks/use-theme";
import { SURFACE_BACKGROUNDS } from "../../../services/technology-icon-contrast";

export interface HeroSkillIconProps {
  skill: ResumeSkill;
}

interface HeroSkillImage {
  source: string;
  enhancedSource?: string;
  background: string;
}

interface HeroSkillImageError {
  source: string;
  enhancedSource?: string;
  onOriginalError: () => void;
  onEnhancedError: () => void;
}

function getHeroSkillSource(
  artwork: OnlineLinkArtwork | undefined,
  fallbackSource: string,
): { source: string; enhancedSource?: string } {
  if (!artwork) return { source: fallbackSource };
  if (artwork.svgSrc) {
    return { source: artwork.svgSrc, enhancedSource: artwork.svgSrc };
  }
  return { source: artwork.original.src };
}

function getHeroSkillBackground(
  artwork: OnlineLinkArtwork | undefined,
): string {
  if (!artwork || artwork.enhancementFailed) return SURFACE_BACKGROUNDS.light;
  return artwork.originalSurface;
}

function getHeroSkillImage(
  artwork: OnlineLinkArtwork | undefined,
  fallbackSource: string,
): HeroSkillImage {
  return {
    ...getHeroSkillSource(artwork, fallbackSource),
    background: getHeroSkillBackground(artwork),
  };
}

function handleHeroSkillImageError({
  source,
  enhancedSource,
  onOriginalError,
  onEnhancedError,
}: HeroSkillImageError) {
  if (enhancedSource && source === enhancedSource) {
    onEnhancedError();
    return;
  }
  onOriginalError();
}

export function HeroSkillIcon({ skill }: HeroSkillIconProps) {
  const { theme } = useTheme();
  const logo: ImageAsset = {
    src: skill.iconSrc,
    width: 24,
    height: 24,
    surface: theme,
  };
  const { artwork, onOriginalError, onEnhancedError } =
    useOnlineLinkArtwork(logo);
  const image = getHeroSkillImage(artwork, skill.iconSrc);

  return (
    <img
      className="hero-skill-icon"
      src={image.source}
      alt=""
      aria-hidden="true"
      width={24}
      height={24}
      loading="lazy"
      onError={() => {
        handleHeroSkillImageError({
          source: image.source,
          enhancedSource: image.enhancedSource,
          onOriginalError,
          onEnhancedError,
        });
      }}
      style={{ backgroundColor: image.background }}
    />
  );
}
