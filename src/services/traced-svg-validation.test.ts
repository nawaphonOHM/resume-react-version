import { describe, expect, it } from "vitest";
import { isSafeTracedSvg } from "./traced-svg-validation";

const SVG_OPEN = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10">';
const SAFE_PATH =
  '<path fill="#123" stroke="none" stroke-width="0" opacity="1" d="M0 0L10 10"/>';
const SAFE_SVG = `${SVG_OPEN}${SAFE_PATH}</svg>`;

describe("isSafeTracedSvg", () => {
  it("accepts a typical imagetracer path document", () => {
    expect(isSafeTracedSvg(SAFE_SVG)).toBe(true);
  });

  it.each([
    ["empty input", ""],
    ["a doctype", `<!doctype svg>${SAFE_SVG}`],
    ["a script child", `${SVG_OPEN}<script/>${SAFE_PATH}</svg>`],
    ["a group child", `${SVG_OPEN}<g>${SAFE_PATH}</g></svg>`],
    [
      "an event attribute",
      `${SVG_OPEN}${SAFE_PATH.replace("fill=", 'onload="alert(1)" fill=')}</svg>`,
    ],
    [
      "a paint reference",
      `${SVG_OPEN}${SAFE_PATH.replace("#123", "url(#paint)")}</svg>`,
    ],
    [
      "opacity above one",
      `${SVG_OPEN}${SAFE_PATH.replace('opacity="1"', 'opacity="1.1"')}</svg>`,
    ],
    [
      "an invalid viewBox",
      `${SVG_OPEN.replace("0 0 10 10", "0 0 0 10")}${SAFE_PATH}</svg>`,
    ],
    [
      "an untrusted description",
      `${SVG_OPEN.replace(">", ' desc="other">')}${SAFE_PATH}</svg>`,
    ],
    ["no paths", `${SVG_OPEN}</svg>`],
    [
      "unsupported path commands",
      `${SVG_OPEN}${SAFE_PATH.replace("M0 0L10 10", "M0 0X10 10")}</svg>`,
    ],
  ])("rejects %s", (_label, svg) => {
    expect(isSafeTracedSvg(svg)).toBe(false);
  });

  it("accepts a matching tracer description and RGB colors", () => {
    const svg = `${SVG_OPEN.replace(">", ' desc="Created with imagetracer.js version 1.2.3">')}<path fill="rgb(12, 34, 255)" stroke="none" stroke-width="0" opacity="0.5" d="M0 0Z"/></svg>`;
    expect(isSafeTracedSvg(svg)).toBe(true);
  });
});
