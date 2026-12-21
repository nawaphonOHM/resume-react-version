import { useEffect, useState } from "react";
import type { ImageAsset } from "../resume-data";
import {
  enhanceOnlineLinkLogo,
  type OnlineLinkArtworkResult,
} from "../services/online-link-artwork";
import {
  SURFACE_BACKGROUNDS,
  type TechnologyIconBackground,
} from "../services/technology-icon-contrast";
import { useTheme, type Theme } from "./use-theme";

export interface OnlineLinkArtwork {
  original: ImageAsset;
  originalSurface: TechnologyIconBackground;
  enhancedSurface: string;
  svgSrc?: string;
  enhancementFailed?: boolean;
}

interface ResolvedArtwork {
  key: string;
  result: OnlineLinkArtworkResult;
}

function getLogoKey(logo: ImageAsset | undefined, tone: Theme) {
  return JSON.stringify([
    logo ? [logo.src, logo.width, logo.height, logo.surface] : [],
    tone,
  ]);
}

function canEnhanceLogo(logo?: ImageAsset): logo is ImageAsset {
  return Boolean(
    logo?.src &&
    Number.isFinite(logo.width) &&
    logo.width > 0 &&
    Number.isFinite(logo.height) &&
    logo.height > 0,
  );
}

function fallbackResult(
  logo: ImageAsset,
  tone: Theme,
): OnlineLinkArtworkResult {
  return {
    presentation: {
      src: logo.src,
      background: SURFACE_BACKGROUNDS[tone],
    },
    enhancementFailed: true,
  };
}

export function enhanceOnlineLinkIcon(
  src: string,
  tone: Theme,
): Promise<OnlineLinkArtworkResult> {
  const icon: ImageAsset = { src, width: 24, height: 24, surface: tone };
  return enhanceOnlineLinkLogo(icon, tone);
}

interface ArtworkSubscription {
  logo: ImageAsset;
  key: string;
  tone: Theme;
  setResolved: (value: ResolvedArtwork) => void;
}

function subscribeToArtwork({
  logo,
  key,
  tone,
  setResolved,
}: ArtworkSubscription) {
  let active = true;
  const update = (result: OnlineLinkArtworkResult) => {
    if (active) setResolved({ key, result });
  };
  void enhanceOnlineLinkLogo(logo, tone)
    .then(update)
    .catch(() => {
      update(fallbackResult(logo, tone));
    });
  return () => {
    active = false;
  };
}

function useResolvedArtwork(
  logo: ImageAsset | undefined,
  key: string,
  tone: Theme,
) {
  const [resolved, setResolved] = useState<ResolvedArtwork | null>(null);
  const src = logo?.src;
  const width = logo?.width;
  const height = logo?.height;
  const surface = logo?.surface;
  useEffect(() => {
    if (!src || !width || !height || !surface) return;
    const currentLogo: ImageAsset = { src, width, height, surface };
    return subscribeToArtwork({ logo: currentLogo, key, tone, setResolved });
  }, [height, key, src, surface, tone, width]);
  return resolved?.key === key ? resolved.result : undefined;
}

function getOriginalSurface(
  logo: ImageAsset,
  result?: OnlineLinkArtworkResult,
): TechnologyIconBackground {
  return result?.presentation.background ?? SURFACE_BACKGROUNDS[logo.surface];
}

interface ArtworkFailures {
  key: string;
  original: boolean;
  enhanced: boolean;
}

function getArtworkFailures(
  failures: ArtworkFailures | null,
  key: string,
): ArtworkFailures {
  return failures?.key === key
    ? failures
    : { key, original: false, enhanced: false };
}

function createOriginalImage(
  logo: ImageAsset,
  result: OnlineLinkArtworkResult | undefined,
  originalSurface: TechnologyIconBackground,
): ImageAsset {
  return {
    ...logo,
    src: result?.presentation.src ?? logo.src,
    surface: originalSurface === SURFACE_BACKGROUNDS.dark ? "dark" : "light",
  };
}

function createUnresolvedArtwork(
  logo: ImageAsset,
  original: ImageAsset,
  originalSurface: TechnologyIconBackground,
): OnlineLinkArtwork | undefined {
  if (canEnhanceLogo(logo)) return undefined;
  return { original, originalSurface, enhancedSurface: originalSurface };
}

function addEnhancedSvg(
  artwork: OnlineLinkArtwork,
  result: OnlineLinkArtworkResult,
  failed: boolean,
): OnlineLinkArtwork {
  if (failed || !result.svgSrc) return artwork;
  return { ...artwork, svgSrc: result.svgSrc };
}

function createArtwork(
  logo: ImageAsset | undefined,
  result: OnlineLinkArtworkResult | undefined,
  failures: ArtworkFailures,
): OnlineLinkArtwork | undefined {
  if (!logo || failures.original) return undefined;
  const originalSurface = getOriginalSurface(logo, result);
  const original = createOriginalImage(logo, result, originalSurface);
  if (!result) return createUnresolvedArtwork(logo, original, originalSurface);
  const artwork: OnlineLinkArtwork = {
    original,
    originalSurface,
    enhancedSurface: result.enhancedSurface ?? originalSurface,
    enhancementFailed: result.enhancementFailed,
  };
  return addEnhancedSvg(artwork, result, failures.enhanced);
}

function isEnhancingLogo(
  logo: ImageAsset | undefined,
  result: OnlineLinkArtworkResult | undefined,
) {
  return canEnhanceLogo(logo) && !result;
}

export function useOnlineLinkArtwork(logo?: ImageAsset): {
  artwork?: OnlineLinkArtwork;
  isEnhancing: boolean;
  onOriginalError: () => void;
  onEnhancedError: () => void;
} {
  const { theme } = useTheme();
  const key = getLogoKey(logo, theme);
  const result = useResolvedArtwork(logo, key, theme);
  const [failures, setFailures] = useState<ArtworkFailures | null>(null);
  const currentFailures = getArtworkFailures(failures, key);
  return {
    artwork: createArtwork(logo, result, currentFailures),
    isEnhancing: isEnhancingLogo(logo, result),
    onOriginalError: () => {
      setFailures({
        key,
        original: true,
        enhanced: currentFailures.enhanced,
      });
    },
    onEnhancedError: () => {
      setFailures({
        key,
        original: currentFailures.original,
        enhanced: true,
      });
    },
  };
}
