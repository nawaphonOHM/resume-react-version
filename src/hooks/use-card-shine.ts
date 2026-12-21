import {
  useCallback,
  useMemo,
  useState,
  type CSSProperties,
  type PointerEventHandler,
} from "react";
import { useReducedMotionPreference } from "./hero-carousel-internals";

export type CardShineSide = "left" | "right";

interface CardShineCorner {
  angle: string;
  position: string;
  side: CardShineSide;
}

export interface CardShineStyle extends CSSProperties {
  "--card-shine-angle"?: string;
  "--card-shine-position"?: string;
}

const CARD_SHINE_CORNERS: readonly CardShineCorner[] = [
  { angle: "115deg", position: "top left", side: "left" },
  { angle: "245deg", position: "top right", side: "right" },
  { angle: "65deg", position: "bottom left", side: "left" },
  { angle: "295deg", position: "bottom right", side: "right" },
];

function cornersForSide(
  side?: CardShineSide | null,
): readonly CardShineCorner[] {
  return side
    ? CARD_SHINE_CORNERS.filter((corner) => corner.side === side)
    : CARD_SHINE_CORNERS;
}

export function useCardShine(side?: CardShineSide | null): {
  onPointerEnter: PointerEventHandler<HTMLElement>;
  onPointerLeave: PointerEventHandler<HTMLElement>;
  isActive: boolean;
  style: CardShineStyle;
} {
  const isReducedMotion = useReducedMotionPreference();
  const [isActive, setIsActive] = useState(false);
  const [selectedCorner, setSelectedCorner] = useState<CardShineCorner>();
  const onPointerEnter: PointerEventHandler<HTMLElement> = useCallback(
    (event) => {
      if (
        isReducedMotion ||
        (event.pointerType !== "mouse" && event.pointerType !== "pen")
      ) {
        setIsActive(false);
        return;
      }
      const availableCorners = cornersForSide(side);
      const selectedIndex = Math.floor(Math.random() * availableCorners.length);
      setSelectedCorner(availableCorners[selectedIndex]);
      setIsActive(true);
    },
    [isReducedMotion, side],
  );
  const onPointerLeave: PointerEventHandler<HTMLElement> = useCallback(() => {
    setIsActive(false);
  }, []);
  const style = useMemo<CardShineStyle>(
    () =>
      selectedCorner
        ? {
            "--card-shine-angle": selectedCorner.angle,
            "--card-shine-position": selectedCorner.position,
          }
        : {},
    [selectedCorner],
  );
  return { onPointerEnter, onPointerLeave, isActive, style };
}
