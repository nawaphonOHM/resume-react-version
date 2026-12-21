import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ImageAsset } from "../resume-data";
import type { OnlineLinkArtworkResult } from "../services/online-link-artwork";
import {
  enhanceOnlineLinkIcon,
  useOnlineLinkArtwork,
} from "./use-online-link-artwork";

const { enhanceOnlineLinkLogo, currentTheme } = vi.hoisted(() => ({
  enhanceOnlineLinkLogo: vi.fn(),
  currentTheme: { value: "light" },
}));

vi.mock("../services/online-link-artwork", () => ({
  enhanceOnlineLinkLogo,
}));

vi.mock("./use-theme", () => ({
  useTheme: () => ({ theme: currentTheme.value }),
}));

const firstLogo: ImageAsset = {
  src: "https://example.test/first.svg",
  width: 24,
  height: 24,
  surface: "light",
};
const secondLogo: ImageAsset = {
  src: "https://example.test/second.svg",
  width: 32,
  height: 32,
  surface: "dark",
};

function resultFor(logo: ImageAsset): OnlineLinkArtworkResult {
  return {
    presentation: {
      src: `data:image/png;base64,${String(logo.width)}`,
      background: logo.surface === "dark" ? "#0d1b2d" : "#ffffff",
    },
    svgSrc: `data:image/svg+xml,${String(logo.width)}`,
    enhancedSurface: "#112233",
  };
}

interface Deferred<T> {
  promise: Promise<T>;
  resolve: (value: T) => void;
}

function deferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((settle) => {
    resolve = settle;
  });
  return { promise, resolve };
}

async function resolveArtwork(
  pending: Deferred<OnlineLinkArtworkResult>,
  value: OnlineLinkArtworkResult,
) {
  await act(async () => {
    pending.resolve(value);
    await pending.promise;
  });
}

async function renderResolvedLogo(logo: ImageAsset) {
  vi.mocked(enhanceOnlineLinkLogo).mockResolvedValue(resultFor(logo));
  const view = renderHook(
    ({ currentLogo }: { currentLogo: ImageAsset }) =>
      useOnlineLinkArtwork(currentLogo),
    { initialProps: { currentLogo: logo } },
  );
  await waitFor(() => {
    expect(view.result.current.isEnhancing).toBe(false);
  });
  return view;
}

describe("useOnlineLinkArtwork", () => {
  beforeEach(() => {
    vi.mocked(enhanceOnlineLinkLogo).mockReset();
    currentTheme.value = "light";
  });

  it("returns the artwork when enhancement resolves", async () => {
    vi.mocked(enhanceOnlineLinkLogo).mockResolvedValue(resultFor(firstLogo));
    const { result } = renderHook(() => useOnlineLinkArtwork(firstLogo));

    expect(result.current.isEnhancing).toBe(true);
    await waitFor(() => {
      expect(result.current.isEnhancing).toBe(false);
    });
    expect(result.current.artwork).toMatchObject({
      original: { src: "data:image/png;base64,24", surface: "light" },
      originalSurface: "#ffffff",
      enhancedSurface: "#112233",
      svgSrc: "data:image/svg+xml,24",
    });
    expect(enhanceOnlineLinkLogo).toHaveBeenCalledWith(firstLogo, "light");
  });

  it("ignores a stale enhancement after the logo changes", async () => {
    const first = deferred<OnlineLinkArtworkResult>();
    const second = deferred<OnlineLinkArtworkResult>();
    vi.mocked(enhanceOnlineLinkLogo)
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise);
    const { result, rerender } = renderHook(
      ({ logo }) => useOnlineLinkArtwork(logo),
      { initialProps: { logo: firstLogo } },
    );

    rerender({ logo: secondLogo });
    await act(async () => {
      first.resolve(resultFor(firstLogo));
      await first.promise;
    });
    expect(result.current.isEnhancing).toBe(true);
    expect(result.current.artwork).toBeUndefined();

    await act(async () => {
      second.resolve(resultFor(secondLogo));
      await second.promise;
    });
    expect(result.current.artwork?.original.src).toBe(
      "data:image/png;base64,32",
    );
  });

  it("falls back to the processed original when a traced SVG fails", async () => {
    const view = await renderResolvedLogo(firstLogo);

    act(() => {
      view.result.current.onEnhancedError();
    });

    expect(view.result.current.artwork).toMatchObject({
      original: { src: "data:image/png;base64,24" },
    });
    expect(view.result.current.artwork?.svgSrc).toBeUndefined();
  });

  it("marks an original-image fallback when contrast enhancement fails", async () => {
    vi.mocked(enhanceOnlineLinkLogo).mockRejectedValue(
      new Error("contrast unavailable"),
    );
    const { result } = renderHook(() => useOnlineLinkArtwork(firstLogo));

    await waitFor(() => {
      expect(result.current.isEnhancing).toBe(false);
    });
    expect(result.current.artwork).toMatchObject({
      original: { src: firstLogo.src },
      enhancementFailed: true,
    });
  });

  it("reprocesses for the new theme and ignores the stale tone result", async () => {
    const [light, dark] = [
      deferred<OnlineLinkArtworkResult>(),
      deferred<OnlineLinkArtworkResult>(),
    ];
    vi.mocked(enhanceOnlineLinkLogo)
      .mockReturnValueOnce(light.promise)
      .mockReturnValueOnce(dark.promise);
    const { result, rerender } = renderHook(
      ({ logo }) => useOnlineLinkArtwork(logo),
      { initialProps: { logo: firstLogo } },
    );

    currentTheme.value = "dark";
    rerender({ logo: firstLogo });
    expect(enhanceOnlineLinkLogo.mock.calls).toEqual([
      [firstLogo, "light"],
      [firstLogo, "dark"],
    ]);
    await resolveArtwork(light, resultFor(firstLogo));
    expect(result.current).toMatchObject({
      isEnhancing: true,
      artwork: undefined,
    });
    await resolveArtwork(dark, resultFor({ ...firstLogo, surface: "dark" }));
    expect(result.current.artwork?.originalSurface).toBe("#0d1b2d");
  });

  it("exposes the online artwork pipeline for 24-pixel skill icons", async () => {
    vi.mocked(enhanceOnlineLinkLogo).mockResolvedValue(resultFor(firstLogo));

    await enhanceOnlineLinkIcon("https://example.test/skill.svg", "dark");

    expect(enhanceOnlineLinkLogo).toHaveBeenCalledWith(
      {
        src: "https://example.test/skill.svg",
        width: 24,
        height: 24,
        surface: "dark",
      },
      "dark",
    );
  });

  it("resets the original failure when the logo changes", async () => {
    const { result, rerender } = await renderResolvedLogo(firstLogo);

    act(() => {
      result.current.onOriginalError();
    });
    expect(result.current.artwork).toBeUndefined();

    vi.mocked(enhanceOnlineLinkLogo).mockResolvedValue(resultFor(secondLogo));
    rerender({ currentLogo: secondLogo });
    expect(result.current.isEnhancing).toBe(true);
    await waitFor(() => {
      expect(result.current.isEnhancing).toBe(false);
    });
    expect(result.current.artwork?.svgSrc).toBe("data:image/svg+xml,32");
  });

  it("falls back to the original when enhanced artwork fails", async () => {
    const { result } = await renderResolvedLogo(firstLogo);

    act(() => {
      result.current.onEnhancedError();
    });
    expect(result.current.artwork?.svgSrc).toBeUndefined();
    expect(result.current.artwork?.original.src).toBe(
      "data:image/png;base64,24",
    );
  });
});
