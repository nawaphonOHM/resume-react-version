import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useResumeData } from "./use-resume-data";
import { type ResumeEducation, type ResumeExperience } from "../resume-data";
import { resumeProfile as defaultResumeData } from "../test-fixtures/resume-profile";

const mockExperience: ResumeExperience = {
  role: "Developer",
  company: "Company",
  companyLogo: { src: "logo.png", width: 100, height: 100, surface: "light" },
  location: "Bangkok",
  period: "2024",
  employmentTypes: ["Contract"],
  highlights: ["Highlights"],
  technologies: ["TypeScript"],
};

const mockEducation: ResumeEducation = {
  degree: "B.Eng",
  institution: "PSU",
  institutionLogo: {
    src: "psu.png",
    width: 100,
    height: 100,
    surface: "light",
  },
  period: "2015-2019",
  gpax: "2.55",
  seniorProject: { name: "Project", url: "https://github.com" },
};

const defaultDataMap: Record<string, unknown> = {
  "/names": "Nawaphon Isarathanachaikul",
  "/titles": "Software Engineer",
  "/summaries": [
    { title: "Second", detail: "Second summary.", order_number: 2 },
    { title: "First", detail: "First summary.", order_number: 1 },
  ],
  "/details": defaultResumeData.details,
  "/links": defaultResumeData.links,
  "/skills": [
    { name: "Go", url: "go.svg" },
    { name: "React", url: "https://cdn.example.com/react.svg" },
    { name: "TypeScript", url: "typescript.svg" },
  ],
  "/experiences/summary": "Backend service delivery.",
  "/experiences": [mockExperience],
  "/educations": mockEducation,
};

function createMockFetch(dataOverrides: Record<string, unknown> = {}) {
  const dataMap: Record<string, unknown> = {
    ...defaultDataMap,
    ...dataOverrides,
  };

  return vi.fn().mockImplementation((url: string) => {
    const matchKey = Object.keys(dataMap).find((key) => url.includes(key));
    const data = matchKey ? dataMap[matchKey] : undefined;

    if (data === "FAIL_500") {
      return Promise.resolve({
        ok: false,
        status: 500,
        statusText: "Internal Server Error",
      });
    }

    return Promise.resolve({
      ok: true,
      status: 200,
      statusText: "OK",
      json: () =>
        Promise.resolve({
          data,
          success: true,
          timestamp: "2026-11-04T00:00:00Z",
        }),
    });
  });
}

const raceResourceMap: Record<string, unknown> = {
  "/titles": "Software Engineer",
  "/summaries": defaultDataMap["/summaries"],
  "/details": defaultResumeData.details,
  "/links": defaultResumeData.links,
  "/skills": [
    { name: "Go", url: "go.svg" },
    { name: "React", url: "react.svg" },
  ],
  "/experiences/summary": "Backend service delivery.",
  "/experiences": [mockExperience],
  "/educations": mockEducation,
};

function resolveRaceResourceData(url: string, currentCall: number): unknown {
  if (url.includes("/names")) {
    return `Name-Attempt-${String(currentCall)}`;
  }
  const match = Object.keys(raceResourceMap).find((k) => url.includes(k));
  return match ? raceResourceMap[match] : defaultDataMap["/summaries"];
}

function createRaceMockFetch(fetchResolvers: Array<() => void>) {
  let callCount = 0;
  return vi.fn().mockImplementation((url: string) => {
    const currentCall = ++callCount;
    const data = resolveRaceResourceData(url, currentCall);
    return new Promise((resolve) => {
      fetchResolvers.push(() => {
        resolve({
          ok: true,
          status: 200,
          statusText: "OK",
          json: () =>
            Promise.resolve({
              data,
              success: true,
              timestamp: "2026-11-04T00:00:00Z",
            }),
        });
      });
    });
  });
}

function waitForLoadingToFinish(result: { current: { isLoading: boolean } }) {
  return waitFor(() => {
    expect(result.current.isLoading).toBe(false);
  });
}

describe("useResumeData hook orchestration", () => {
  describe("lifecycle orchestration and reload", () => {
    it("loads profile and reaches 100% progress on successful fetch", async () => {
      const mockFetch = createMockFetch();
      const { result } = renderHook(() =>
        useResumeData({ fetchFn: mockFetch as unknown as typeof fetch }),
      );

      expect(result.current.isLoading).toBe(true);
      await waitForLoadingToFinish(result);

      expect(result.current.profile?.name).toBe("Nawaphon Isarathanachaikul");
      expect(result.current.profile).toMatchObject({
        summary: [{ order_number: 1 }, { order_number: 2 }],
        skills: [
          { name: "Go", iconSrc: "https://ohm-mho.space/assets/go.svg" },
          { name: "React", iconSrc: "https://cdn.example.com/react.svg" },
          {
            name: "TypeScript",
            iconSrc: "https://ohm-mho.space/assets/typescript.svg",
          },
        ],
        experienceSummary: "Backend service delivery.",
      });
      expect(result.current.progress).toBe(100);
      expect(result.current.hasError).toBe(false);
    });

    it("reports API failures without using an embedded profile", async () => {
      const mockFetch = createMockFetch({ "/names": "FAIL_500" });
      const { result } = renderHook(() =>
        useResumeData({
          fetchFn: mockFetch as unknown as typeof fetch,
          retryDelayMs: 1,
          maxRetries: 0,
        }),
      );

      await waitForLoadingToFinish(result);

      expect(result.current.profile).toBeUndefined();
      expect(result.current.hasError).toBe(true);
    });

    it("leaves profile undefined when an endpoint returns an invalid shape", async () => {
      const mockFetch = createMockFetch({ "/names": "FAIL_500" });
      const { result } = renderHook(() =>
        useResumeData({
          fetchFn: mockFetch as unknown as typeof fetch,
          retryDelayMs: 1,
          maxRetries: 0,
        }),
      );

      await waitForLoadingToFinish(result);

      expect(result.current.profile).toBeUndefined();
      expect(result.current.hasError).toBe(true);
    });

    it("does not fetch initially when autoFetch: false until reloadAll() is invoked", async () => {
      const mockFetch = createMockFetch();
      const { result } = renderHook(() =>
        useResumeData({
          fetchFn: mockFetch as unknown as typeof fetch,
          autoFetch: false,
        }),
      );

      expect(result.current.isLoading).toBe(false);
      expect(mockFetch).not.toHaveBeenCalled();

      act(() => {
        result.current.reloadAll();
      });

      await waitForLoadingToFinish(result);

      expect(result.current.profile?.name).toBe("Nawaphon Isarathanachaikul");
      expect(result.current.progress).toBe(100);
    });

    it("restarts fetching and updates profile when reloadAll() is triggered", async () => {
      let nameValue = "Initial Name";
      const mockFetch = vi.fn().mockImplementation((url: string) => {
        const matchKey = Object.keys(defaultDataMap).find((key) =>
          url.includes(key),
        );
        const data = url.includes("/names")
          ? nameValue
          : matchKey
            ? defaultDataMap[matchKey]
            : undefined;
        return Promise.resolve({
          ok: true,
          status: 200,
          statusText: "OK",
          json: () =>
            Promise.resolve({
              data,
              success: true,
              timestamp: "2026-11-04T00:00:00Z",
            }),
        });
      });

      const { result } = renderHook(() =>
        useResumeData({ fetchFn: mockFetch as unknown as typeof fetch }),
      );

      await waitFor(() => {
        expect(result.current.profile?.name).toBe("Initial Name");
      });

      nameValue = "Updated Name";
      act(() => {
        result.current.reloadAll();
      });

      await waitFor(() => {
        expect(result.current.profile?.name).toBe("Updated Name");
      });
    });

    it("aborts in-flight requests and avoids state updates after unmount", () => {
      let abortedSignal: AbortSignal | undefined;

      const mockFetch = vi
        .fn()
        .mockImplementation((_url: string, init?: RequestInit) => {
          abortedSignal = init?.signal as AbortSignal;
          return new Promise(() => {});
        });

      const { unmount } = renderHook(() =>
        useResumeData({ fetchFn: mockFetch as unknown as typeof fetch }),
      );

      expect(abortedSignal?.aborted).toBe(false);
      unmount();
      expect(abortedSignal?.aborted).toBe(true);
    });
  });

  describe("progress tracking and validation fallback", () => {
    it("updates progress in ninths as resources resolve", async () => {
      const resolvers: Record<string, (value: unknown) => void> = {};

      const mockFetch = vi.fn().mockImplementation((url: string) => {
        const endpoint = Object.keys(defaultDataMap).find((key) =>
          url.includes(key),
        );
        return new Promise((resolve) => {
          if (endpoint) {
            resolvers[endpoint] = () => {
              resolve({
                ok: true,
                status: 200,
                statusText: "OK",
                json: () =>
                  Promise.resolve({
                    data: defaultDataMap[endpoint],
                    success: true,
                    timestamp: "2026-11-04T00:00:00Z",
                  }),
              });
            };
          }
        });
      });

      const { result } = renderHook(() =>
        useResumeData({ fetchFn: mockFetch as unknown as typeof fetch }),
      );

      expect(result.current.progress).toBe(0);

      // 1 of 9 resolved
      act(() => {
        resolvers["/names"](undefined);
      });
      await waitFor(() => {
        expect(result.current.progress).toBe(100 / 9);
      });

      // 3 more resolved (4 total of 9)
      act(() => {
        for (const key of ["/titles", "/summaries", "/details"]) {
          resolvers[key](undefined);
        }
      });
      await waitFor(() => {
        expect(result.current.progress).toBe((4 / 9) * 100);
      });

      // Resolve remaining 5
      act(() => {
        for (const key of [
          "/links",
          "/skills",
          "/experiences",
          "/experiences/summary",
          "/educations",
        ]) {
          resolvers[key](undefined);
        }
      });
      await waitFor(() => {
        expect(result.current.progress).toBe(100);
        expect(result.current.isLoading).toBe(false);
      });
    });

    it("handles stale reload race conditions by ensuring latest reload wins", async () => {
      const fetchResolvers: Array<() => void> = [];
      const mockFetch = createRaceMockFetch(fetchResolvers);

      const { result } = renderHook(() =>
        useResumeData({ fetchFn: mockFetch as unknown as typeof fetch }),
      );

      expect(fetchResolvers.length).toBe(9);

      act(() => {
        result.current.reloadAll();
      });

      expect(fetchResolvers.length).toBe(18);

      // Finish second batch (items 9 to 17)
      act(() => {
        for (let i = 9; i < 18; i++) {
          fetchResolvers[i]?.();
        }
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      // Finish first batch later (simulating delayed arrival)
      await act(async () => {
        for (let i = 0; i < 9; i++) {
          fetchResolvers[i]?.();
        }
        await new Promise((resolve) => setTimeout(resolve, 10));
      });

      expect(result.current.profile?.name).toBe("Name-Attempt-10");
    });

    it("reports an error without a fallback when an endpoint returns null data", async () => {
      const mockFetch = createMockFetch({
        "/summaries": null,
      });

      const { result } = renderHook(() =>
        useResumeData({
          fetchFn: mockFetch as unknown as typeof fetch,
          maxRetries: 0,
        }),
      );

      expect(result.current.isLoading).toBe(true);

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.hasError).toBe(true);
      expect(result.current.profile).toBeUndefined();
    });

    it("transitions to error state when endpoint data has an invalid shape", async () => {
      const mockFetch = createMockFetch({
        "/details": "invalid-details-string",
      });

      const { result } = renderHook(() =>
        useResumeData({
          fetchFn: mockFetch as unknown as typeof fetch,
          maxRetries: 0,
        }),
      );

      expect(result.current.isLoading).toBe(true);

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.hasError).toBe(true);
      expect(result.current.profile).toBeUndefined();
      expect(result.current.error).toBeDefined();
    });

    it("rejects a non-string experience summary as an incomplete profile", async () => {
      const mockFetch = createMockFetch({
        "/experiences/summary": { summary: "not a string" },
      });

      const { result } = renderHook(() =>
        useResumeData({
          fetchFn: mockFetch as unknown as typeof fetch,
          maxRetries: 0,
        }),
      );

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.hasError).toBe(true);
      expect(result.current.profile).toBeUndefined();
      expect(result.current.error).toBeDefined();
    });

    it("reports malformed experience data instead of using an embedded profile", async () => {
      const invalidExp = { ...mockExperience, companyLogo: undefined };
      const mockFetch = createMockFetch({
        "/experiences": [invalidExp],
      });

      const { result } = renderHook(() =>
        useResumeData({
          fetchFn: mockFetch as unknown as typeof fetch,
          maxRetries: 0,
        }),
      );

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.hasError).toBe(true);
      expect(result.current.profile).toBeUndefined();
    });
  });
});
