const SVG_NAMESPACE = "http://www.w3.org/2000/svg";
const ROOT_ATTRIBUTES = new Set([
  "xmlns",
  "viewBox",
  "version",
  "width",
  "height",
  "desc",
]);
const PATH_ATTRIBUTES = new Set([
  "fill",
  "stroke",
  "stroke-width",
  "opacity",
  "d",
]);

function hasOnlyAttributes(element: Element, allowed: ReadonlySet<string>) {
  return [...element.attributes].every((attribute) =>
    allowed.has(attribute.name),
  );
}

function isTracerDescription(value: string | null) {
  return (
    value === null ||
    /^Created with imagetracer\.js version \d+\.\d+\.\d+$/.test(value)
  );
}

function isValidViewBox(value: string | null) {
  if (!value) return false;
  const values = value
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  return (
    values.length === 4 &&
    values.every(Number.isFinite) &&
    values[2] > 0 &&
    values[3] > 0
  );
}

function isPositiveNumber(value: string) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0;
}

function isSafeColor(value: string | null) {
  if (!value) return false;
  if (
    value === "none" ||
    /^#(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/i.test(value)
  ) {
    return true;
  }
  const rgb = /^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/.exec(
    value,
  );
  return rgb?.slice(1).every((channel) => Number(channel) <= 255) ?? false;
}

function isNonNegativeNumber(value: string) {
  const number = Number(value);
  return Number.isFinite(number) && number >= 0;
}

function isOpacity(value: string) {
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 && number <= 1;
}

function hasAllowedPathAttributes(path: Element) {
  return (
    hasOnlyAttributes(path, PATH_ATTRIBUTES) && path.childNodes.length === 0
  );
}

function hasSafePathAppearance(path: Element) {
  const fill = path.getAttribute("fill");
  const stroke = path.getAttribute("stroke");
  const strokeWidth = path.getAttribute("stroke-width");
  const opacity = path.getAttribute("opacity");
  return (
    isSafeColor(fill) &&
    isSafeColor(stroke) &&
    strokeWidth !== null &&
    isNonNegativeNumber(strokeWidth) &&
    opacity !== null &&
    isOpacity(opacity)
  );
}

function hasSafePathData(path: Element) {
  const data = path.getAttribute("d");
  return (
    data !== null &&
    /^[MmLlHhVvCcSsQqTtAaZz0-9.,+\-\sEe]+$/.test(data) &&
    /[Mm]/.test(data)
  );
}

function isSafePath(path: Element) {
  return (
    hasAllowedPathAttributes(path) &&
    hasSafePathAppearance(path) &&
    hasSafePathData(path)
  );
}

function hasSafeRootAttributes(root: Element) {
  return (
    hasOnlyAttributes(root, ROOT_ATTRIBUTES) &&
    root.getAttribute("xmlns") === SVG_NAMESPACE &&
    isTracerDescription(root.getAttribute("desc")) &&
    isValidViewBox(root.getAttribute("viewBox"))
  );
}

function hasValidDimensions(root: Element) {
  return ["width", "height"].every(
    (attribute) =>
      !root.hasAttribute(attribute) ||
      isPositiveNumber(root.getAttribute(attribute) ?? ""),
  );
}

function isSvgRoot(root: Element) {
  return root.localName === "svg" && root.namespaceURI === SVG_NAMESPACE;
}

function isValidDocument(document: Document) {
  const root = document.documentElement;
  return (
    document.childNodes.length === 1 &&
    !document.doctype &&
    isSvgRoot(root) &&
    hasSafeRootAttributes(root) &&
    hasValidDimensions(root)
  );
}

function isSafePathNode(node: Node) {
  return (
    node.nodeType === 1 &&
    (node as Element).namespaceURI === SVG_NAMESPACE &&
    (node as Element).localName === "path" &&
    isSafePath(node as Element)
  );
}

function hasOnlySafePaths(root: Element) {
  let pathCount = 0;
  for (const child of root.childNodes) {
    if (child.nodeType === 3 && !child.textContent?.trim()) continue;
    if (!isSafePathNode(child)) return false;
    pathCount++;
  }
  return pathCount > 0;
}

export function isSafeTracedSvg(svg: string): boolean {
  if (
    !svg.trim() ||
    /<!doctype/i.test(svg) ||
    typeof DOMParser === "undefined"
  ) {
    return false;
  }
  try {
    const document = new DOMParser().parseFromString(svg, "image/svg+xml");
    return (
      isValidDocument(document) && hasOnlySafePaths(document.documentElement)
    );
  } catch {
    return false;
  }
}
