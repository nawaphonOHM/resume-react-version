export function HeroVisual() {
  return (
    <div className="hero-visual" aria-hidden="true">
      <div className="hero-orbit hero-orbit-outer" />
      <div className="hero-orbit hero-orbit-inner" />
      <div className="hero-monogram">NI</div>
      <span className="hero-code hero-code-left font-mono">&lt;/&gt;</span>
      <span className="hero-code hero-code-right font-mono">{"{ }"}</span>
    </div>
  );
}
