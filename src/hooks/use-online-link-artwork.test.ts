import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ImageAsset } from "../resume-data";
import type { OnlineLinkArtworkResult } from "../services/online-link-artwork";
import { useOnlineLinkArtwork } from "./use-online-link-artwork";

const { enhanceOnlineLinkLogo } = vi.hoisted(() => ({
  enhanceOnlineLinkLogo: vi.fn(),
}));

vi.mock("../services/online-link-artwork", () => ({
  enhanceOnlineLinkLogo,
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

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((settle) => {
    resolve = settle;
  });
  return { promise, resolve };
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
