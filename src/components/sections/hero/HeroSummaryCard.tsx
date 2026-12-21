import type { ResumeSummary } from "../../../resume-data";
import {
  useCardShine,
  type CardShineSide,
} from "../../../hooks/use-card-shine";

export interface HeroSummaryCardProps {
  summary: ResumeSummary;
  shineSide?: CardShineSide | null;
}

export function HeroSummaryCard({ summary, shineSide }: HeroSummaryCardProps) {
  const shine = useCardShine(shineSide);
  return (
    <article
      className="hero-summary-card hero-card-shine"
      onPointerEnter={shine.onPointerEnter}
      onPointerLeave={shine.onPointerLeave}
      data-card-shine-active={String(shine.isActive)}
      style={shine.style}
    >
      <p className="hero-summary-card__order">
        {String(summary.order_number).padStart(2, "0")}
      </p>
      <div className="hero-summary-card__copy">
        <h2 className="hero-summary-card__title">{summary.title}</h2>
        <p className="hero-summary-card__detail">{summary.detail}</p>
      </div>
    </article>
  );
}
