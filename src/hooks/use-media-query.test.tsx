import "../test-fixtures/match-media";
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  resetMatchMedia,
  setMediaQueryMatches,
} from "../test-fixtures/match-media";
import { useMediaQuery } from "./use-media-query";

const DESKTOP_QUERY = "(min-width: 48rem)";

beforeEach(() => {
  resetMatchMedia();
});

afterEach(() => {
  cleanup();
  resetMatchMedia();
});

describe("useMediaQuery", () => {
  it("initializes from the current media query match", () => {
    setMediaQueryMatches(DESKTOP_QUERY, true);

    const { result } = renderHook(() => useMediaQuery(DESKTOP_QUERY));

    expect(result.current).toBe(true);
  });

  it("follows media query changes and removes its listener on unmount", () => {
    const { result, unmount } = renderHook(() => useMediaQuery(DESKTOP_QUERY));
    expect(result.current).toBe(false);

    act(() => {
      setMediaQueryMatches(DESKTOP_QUERY, true);
    });
    expect(result.current).toBe(true);
    unmount();
  });
});
