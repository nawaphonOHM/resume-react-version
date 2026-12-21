import type { ImageAsset } from "../resume-data";
import {
  enhanceTechnologyIcon,
  SURFACE_BACKGROUNDS,
  type TechnologyIconPresentation,
  type TechnologyIconTone,
} from "./technology-icon-contrast";
import { isSafeTracedSvg } from "./traced-svg-validation";

export const IMAGE_TRACER_URL =
  "https://cdn.jsdelivr.net/npm/imagetracerjs/+esm";

export const TRACING_OPTIONS = {
  viewbox: true,
  colorsampling: 2,
  numberofcolors: 16,
  colorquantcycles: 3,
  pathomit: 0,
  strokewidth: 0,
  rightangleenhance: true,
  scale: 1,
  roundcoords: 1,
  desc: false,
} as const;

export interface ImageTracer {
  imagedataToSVG(data: ImageData, options: typeof TRACING_OPTIONS): string;
}

export interface OnlineLinkArtworkResult {
  presentation: TechnologyIconPresentation;
  svgSrc?: string;
  enhancedSurface?: `#${string}`;
  enhancementFailed?: boolean;
}

interface OnlineLinkArtworkDependencies {
  enhanceLogo: typeof enhanceTechnologyIcon;
  loadModule: (url: string) => Promise<unknown>;
  decode?: typeof decodePngToImageData;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isImageTracer(value: unknown): value is ImageTracer {
  return isRecord(value) && typeof value.imagedataToSVG === "function";
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      resolve(image);
    };
    image.onerror = () => {
      reject(new Error("Could not decode optimized PNG"));
    };
    image.src = src;
  });
}

function readImageData(image: HTMLImageElement): ImageData {
  const { naturalWidth: width, naturalHeight: height } = image;
  if (width <= 0 || height <= 0)
    throw new Error("Optimized PNG has invalid dimensions");
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context)
    throw new Error("Could not create optimized PNG canvas context");
  context.drawImage(image, 0, 0, width, height);
  return context.getImageData(0, 0, width, height);
}

export async function decodePngToImageData(src: string): Promise<ImageData> {
  if (!/^data:image\/png;base64,[\da-z+/]+=*$/i.test(src)) {
    throw new Error("Expected optimizer PNG data URL");
  }
  return readImageData(await loadImage(src));
}

function getOpaqueColor(data: Uint8ClampedArray, offset: number) {
  if (data[offset + 3] !== 255) return undefined;
  const red = data[offset];
  const green = data[offset + 1];
  const blue = data[offset + 2];
  return `#${red.toString(16).padStart(2, "0")}${green
    .toString(16)
    .padStart(2, "0")}${blue.toString(16).padStart(2, "0")}`;
}

function countCornerColors(imageData: ImageData) {
  const { data, width, height } = imageData;
  const offsets = [
    0,
    (width - 1) * 4,
    (height - 1) * width * 4,
    (width * height - 1) * 4,
  ];
  const counts = new Map<string, number>();
  for (const offset of offsets) {
    const color = getOpaqueColor(data, offset);
    if (!color) continue;
    counts.set(color, (counts.get(color) ?? 0) + 1);
  }
  return counts;
}

function mostFrequentColor(counts: Map<string, number>) {
  let color: `#${string}` | undefined;
  let highestCount = 0;
  for (const [candidate, count] of counts) {
    if (count > highestCount) {
      color = candidate as `#${string}`;
      highestCount = count;
    }
  }
  return color;
}

export function sampleImageBackground(
  imageData: ImageData,
): `#${string}` | undefined {
  if (
    imageData.width <= 0 ||
    imageData.height <= 0 ||
    imageData.data.length === 0
  ) {
    return undefined;
  }
  return mostFrequentColor(countCornerColors(imageData));
}

export function createOnlineLinkArtworkEnhancer({
  enhanceLogo,
  loadModule,
  decode = decodePngToImageData,
}: OnlineLinkArtworkDependencies) {
  const results = new Map<string, Promise<OnlineLinkArtworkResult>>();
  let tracerPromise: Promise<ImageTracer> | undefined;

  const loadTracer = () => {
    if (!tracerPromise) {
      tracerPromise = loadModule(IMAGE_TRACER_URL).then((module) => {
        if (!isRecord(module) || !isImageTracer(module.default)) {
          throw new TypeError(
            "ImageTracer module has no callable default tracer",
          );
        }
        return module.default;
      });
    }
    return tracerPromise;
  };

  const tracePresentation = async (
    presentation: TechnologyIconPresentation,
  ): Promise<OnlineLinkArtworkResult> => {
    const [imageData, tracer] = await Promise.all([
      decode(presentation.src),
      loadTracer(),
    ]);
    const svg = tracer.imagedataToSVG(imageData, TRACING_OPTIONS);
    if (!isSafeTracedSvg(svg)) return { presentation };
    const enhancedSurface = sampleImageBackground(imageData);
    return {
      presentation,
      svgSrc: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
      ...(enhancedSurface ? { enhancedSurface } : {}),
    };
  };

  return function enhanceOnlineLinkArtwork(
    logo: ImageAsset,
    tone?: TechnologyIconTone,
  ): Promise<OnlineLinkArtworkResult> {
    const key = JSON.stringify([
      logo.src,
      logo.width,
      logo.height,
      tone ?? null,
    ]);
    const cached = results.get(key);
    if (cached) return cached;

    const fallback: TechnologyIconPresentation = {
      src: logo.src,
      background: SURFACE_BACKGROUNDS[tone ?? "light"],
    };
    const pending = Promise.resolve()
      .then(() =>
        enhanceLogo({
          src: logo.src,
          width: logo.width,
          height: logo.height,
          tone,
        }),
      )
      .then((presentation) =>
        presentation.src === logo.src
          ? { presentation, enhancementFailed: true }
          : tracePresentation(presentation).catch(() => ({ presentation })),
      )
      .catch(() => ({ presentation: fallback, enhancementFailed: true }));

    results.set(key, pending);
    return pending;
  };
}

export const enhanceOnlineLinkLogo = createOnlineLinkArtworkEnhancer({
  enhanceLogo: enhanceTechnologyIcon,
  loadModule: (url) => import(/* @vite-ignore */ url),
});
