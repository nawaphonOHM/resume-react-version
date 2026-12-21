import { describe, expect, it, vi } from "vitest";
import type { ImageAsset } from "../resume-data";
import {
  createOnlineLinkArtworkEnhancer,
  decodePngToImageData,
  IMAGE_TRACER_URL,
  sampleImageBackground,
  TRACING_OPTIONS,
  type ImageTracer,
} from "./online-link-artwork";
import type { TechnologyIconPresentation } from "./technology-icon-contrast";

const logo: ImageAsset = {
  src: "https://example.test/logo.svg",
  width: 2,
  height: 2,
  surface: "dark",
};
const originalPresentation: TechnologyIconPresentation = {
  src: logo.src,
  background: "#ffffff",
};
const optimizedPresentation: TechnologyIconPresentation = {
  src: "data:image/png;base64,optimized",
  background: "#0d1b2d",
};
const safeSvg =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2 2"><path fill="#123" stroke="none" stroke-width="0" opacity="1" d="M0 0L2 2"/></svg>';

function pixels(data: number[], width = 2, height = 2) {
  return { data: new Uint8ClampedArray(data), width, height } as ImageData;
}

function createEnhancer(options?: {
  presentation?: TechnologyIconPresentation;
  svg?: string;
  module?: unknown;
  decode?: typeof decodePngToImageData;
  traceFailure?: boolean;
  enhanceFailure?: boolean;
}) {
  const trace = vi.fn<ImageTracer["imagedataToSVG"]>(() => {
    if (options?.traceFailure) throw new Error("trace failed");
    return options?.svg ?? safeSvg;
  });
  const tracer: ImageTracer = { imagedataToSVG: trace };
  const enhanceLogo = vi.fn(() => {
    if (options?.enhanceFailure) {
      return Promise.reject(new Error("contrast failed"));
    }
    return Promise.resolve(options?.presentation ?? optimizedPresentation);
  });
  const loadModule = vi.fn(() =>
    Promise.resolve(options?.module ?? { default: tracer }),
  );
  const decodeDefault = vi.fn(() =>
    Promise.resolve(
      pixels([255, 0, 0, 255, 0, 0, 0, 0, 0, 0, 0, 255, 255, 0, 0, 255], 2, 2),
    ),
  );
  const decode = options?.decode ?? decodeDefault;

  return {
    enhance: createOnlineLinkArtworkEnhancer({
      enhanceLogo,
      loadModule,
      decode,
    }),
    enhanceLogo,
    loadModule,
    decode,
    trace,
  };
}

describe("online-link artwork", () => {
  it("traces validated output and samples the enhanced surface", async () => {
    const setup = createEnhancer();
    await expect(setup.enhance(logo)).resolves.toEqual({
      presentation: optimizedPresentation,
      svgSrc: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(safeSvg)}`,
      enhancedSurface: "#ff0000",
    });
    expect(setup.decode).toHaveBeenCalledWith(optimizedPresentation.src);
    expect(setup.loadModule).toHaveBeenCalledWith(IMAGE_TRACER_URL);
    expect(setup.trace).toHaveBeenCalledWith(
      expect.any(Object),
      TRACING_OPTIONS,
    );
  });

  it("passes tones through the enhancer and caches each tone separately", async () => {
    const setup = createEnhancer();
    const dark = setup.enhance(logo, "dark");
    const light = setup.enhance(logo, "light");

    await Promise.all([dark, light]);

    expect(setup.enhanceLogo).toHaveBeenNthCalledWith(1, {
      src: logo.src,
      width: logo.width,
      height: logo.height,
      tone: "dark",
    });
    expect(setup.enhanceLogo).toHaveBeenNthCalledWith(2, {
      src: logo.src,
      width: logo.width,
      height: logo.height,
      tone: "light",
    });
    expect(setup.enhance(logo, "dark")).toBe(dark);
    expect(setup.enhance(logo, "light")).toBe(light);
  });

  it("skips tracing when contrast returns the original logo", async () => {
    const setup = createEnhancer({ presentation: originalPresentation });
    await expect(setup.enhance(logo)).resolves.toEqual({
      presentation: originalPresentation,
      enhancementFailed: true,
    });
    expect(setup.enhanceLogo).toHaveBeenCalledWith({
      src: logo.src,
      width: logo.width,
      height: logo.height,
      tone: undefined,
    });
    expect(setup.loadModule).not.toHaveBeenCalled();
  });

  it.each([
    [
      "PNG decode failure",
      { decode: vi.fn(() => Promise.reject(new Error("decode failed"))) },
    ],
    ["an invalid module shape", { module: { default: {} } }],
    ["invalid SVG", { svg: "<svg/>" }],
    ["a tracer exception", { traceFailure: true }],
  ])("falls back to the contrast result after %s", async (_label, options) => {
    const setup = createEnhancer(options);
    await expect(setup.enhance(logo)).resolves.toEqual({
      presentation: optimizedPresentation,
    });
  });

  it("falls back to the original logo if contrast enhancement rejects", async () => {
    const setup = createEnhancer({ enhanceFailure: true });
    await expect(setup.enhance(logo)).resolves.toEqual({
      presentation: { src: logo.src, background: "#ffffff" },
      enhancementFailed: true,
    });

    const darkSetup = createEnhancer({ enhanceFailure: true });
    await expect(darkSetup.enhance(logo, "dark")).resolves.toEqual({
      presentation: { src: logo.src, background: "#0d1b2d" },
      enhancementFailed: true,
    });
  });

  it("loads the tracer once and caches in-flight and completed logo results", async () => {
    const setup = createEnhancer();
    const first = setup.enhance(logo);
    expect(setup.enhance(logo)).toBe(first);
    await first;
    await setup.enhance({ ...logo, width: 3 });
    expect(setup.loadModule).toHaveBeenCalledTimes(1);
    expect(setup.enhanceLogo).toHaveBeenCalledTimes(2);
  });

  it("samples the most common opaque corner and ignores transparent pixels", () => {
    expect(
      sampleImageBackground(
        pixels([255, 0, 0, 255, 0, 0, 0, 0, 0, 0, 0, 255, 255, 0, 0, 255]),
      ),
    ).toBe("#ff0000");
    expect(sampleImageBackground(pixels([], 0, 0))).toBeUndefined();
    expect(sampleImageBackground(pixels([0, 0, 0, 0], 1, 1))).toBeUndefined();
  });
});
