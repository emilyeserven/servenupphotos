import {
  BusFront,
  CableCar,
  CarTaxiFront,
  Footprints,
  type LucideIcon,
  Pause,
  Route,
  Shuffle,
  TrainFront,
  TramFront,
} from "lucide-react";
import type { Gap } from "@/utils/trip-gaps";

/** What each gap between two photos can be, as the photo strip offers it, with its icon. */
export const GAPS: { gap: Gap; label: string; icon: LucideIcon }[] = [
  { gap: "walk", label: "Keep walking", icon: Footprints },
  { gap: "break", label: "Break", icon: Pause },
  { gap: "train", label: "Train", icon: TrainFront },
  { gap: "subway", label: "Subway", icon: TramFront },
  { gap: "bus", label: "Bus", icon: BusFront },
  { gap: "car", label: "Car or taxi", icon: CarTaxiFront },
  { gap: "ropeway", label: "Ropeway or gondola", icon: CableCar },
  { gap: "transit", label: "Transit (kind unknown)", icon: Route },
  { gap: "wander", label: "Wandered the area (no set route)", icon: Shuffle },
];

/** The gap's entry in GAPS. */
export function gapInfo(gap: Gap) {
  return GAPS.find((g) => g.gap === gap) ?? GAPS[0]!;
}
