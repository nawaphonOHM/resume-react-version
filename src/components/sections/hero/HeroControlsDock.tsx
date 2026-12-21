import { useEffect, useRef, useState, type ReactNode } from "react";

export interface HeroControlsDockProps {
  children: ReactNode;
}

export function HeroControlsDock({ children }: HeroControlsDockProps) {
  const anchorRef = useRef<HTMLSpanElement>(null);
  const [isFloating, setIsFloating] = useState(false);

  useEffect(() => {
    const anchor = anchorRef.current;
    if (!anchor || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => {
      const entry = entries.find((candidate) => candidate.target === anchor);
      if (entry) setIsFloating(!entry.isIntersecting);
    });
    observer.observe(anchor);
    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div
      className={`hero-controls-dock${isFloating ? " hero-controls-dock--floating" : ""}`}
      data-floating={String(isFloating)}
    >
      <span
        ref={anchorRef}
        className="hero-controls-dock__anchor"
        aria-hidden="true"
      />
      <div className="hero-controls-dock__content">{children}</div>
    </div>
  );
}
