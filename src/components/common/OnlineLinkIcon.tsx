import type { CSSProperties } from "react";
import Icon from "@jetbrains/ring-ui-built/components/icon/icon";
import Tooltip from "@jetbrains/ring-ui-built/components/tooltip/tooltip";
import { Directions } from "@jetbrains/ring-ui-built/components/popup/popup.consts";
import type { ImageAsset, ResumeLink } from "../../resume-data";
import type { OnlineLinkArtwork } from "../../hooks/use-online-link-artwork";
import { useOnlineLinkArtwork } from "../../hooks/use-online-link-artwork";
import { SURFACE_BACKGROUNDS } from "../../services/technology-icon-contrast";
import { linkIcon, resizeIcon } from "./material-icons";
import "./OnlineLinkIcon.css";

export interface OnlineLinkIconProps {
  link: ResumeLink;
}

const FALLBACK_ICON = resizeIcon(linkIcon, 24);

interface LinkArtworkImageProps {
  logo?: ImageAsset;
  artwork?: OnlineLinkArtwork;
  isEnhancing: boolean;
  onError: () => void;
}

function OriginalLinkImage({
  logo,
  artwork,
  isEnhancing,
  onError,
}: LinkArtworkImageProps) {
  if (!logo || (!artwork && !isEnhancing)) return null;
  const image = artwork?.original ?? logo;
  return (
    <img
      className="online-link-icon__image online-link-icon__image--original"
      src={image.src}
      width={image.width}
      height={image.height}
      alt=""
      onError={onError}
    />
  );
}

function EnhancedLinkImage({ artwork, onError }: LinkArtworkImageProps) {
  if (!artwork?.svgSrc) return null;
  return (
    <img
      className="online-link-icon__image online-link-icon__image--enhanced"
      src={artwork.svgSrc}
      width={artwork.original.width}
      height={artwork.original.height}
      alt=""
      onError={onError}
    />
  );
}

function LinkFallback({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return (
    <span className="online-link-icon__fallback">
      <Icon glyph={FALLBACK_ICON} />
    </span>
  );
}

function LinkSpinner({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return <span className="online-link-icon__spinner" aria-hidden="true" />;
}

function getLinkClassName(label: string) {
  return label.toLowerCase() === "github"
    ? "online-link-icon online-link-icon--github"
    : "online-link-icon";
}

function getFrameStyle(
  logo: ImageAsset | undefined,
  artwork: OnlineLinkArtwork | undefined,
) {
  const originalSurface =
    artwork?.originalSurface ?? SURFACE_BACKGROUNDS[logo?.surface ?? "light"];
  return {
    "--online-link-original-surface": originalSurface,
    "--online-link-enhanced-surface":
      artwork?.enhancedSurface ?? originalSurface,
  } as CSSProperties & {
    "--online-link-original-surface": string;
    "--online-link-enhanced-surface": string;
  };
}

function LinkArtworkFrame({
  link,
  artwork,
  isEnhancing,
  onOriginalError,
  onEnhancedError,
}: {
  link: ResumeLink;
  artwork?: OnlineLinkArtwork;
  isEnhancing: boolean;
  onOriginalError: () => void;
  onEnhancedError: () => void;
}) {
  const hasEnhancedArtwork = Boolean(artwork?.svgSrc);
  const showFallback = !link.logo || (!artwork && !isEnhancing);
  const frameClass = hasEnhancedArtwork
    ? "online-link-icon__frame online-link-icon__frame--enhanced"
    : "online-link-icon__frame";

  return (
    <span
      className={frameClass}
      style={getFrameStyle(link.logo, artwork)}
      aria-hidden="true"
    >
      <OriginalLinkImage
        logo={link.logo}
        artwork={artwork}
        isEnhancing={isEnhancing}
        onError={onOriginalError}
      />
      <EnhancedLinkImage
        logo={link.logo}
        artwork={artwork}
        isEnhancing={isEnhancing}
        onError={onEnhancedError}
      />
      <LinkFallback visible={showFallback} />
      <LinkSpinner visible={isEnhancing} />
    </span>
  );
}

export function OnlineLinkIcon({ link }: OnlineLinkIconProps) {
  const { artwork, isEnhancing, onOriginalError, onEnhancedError } =
    useOnlineLinkArtwork(link.logo);

  return (
    <Tooltip
      title={`Open ${link.label} in a new tab`}
      popupProps={{ directions: [Directions.BOTTOM_CENTER] }}
    >
      <a
        className={getLinkClassName(link.label)}
        href={link.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={link.label}
        aria-busy={isEnhancing ? true : undefined}
      >
        <LinkArtworkFrame
          link={link}
          artwork={artwork}
          isEnhancing={isEnhancing}
          onOriginalError={onOriginalError}
          onEnhancedError={onEnhancedError}
        />
      </a>
    </Tooltip>
  );
}
