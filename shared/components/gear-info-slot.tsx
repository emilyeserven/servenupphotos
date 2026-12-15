import { createContext, type ReactNode, useContext } from "react";

/** What a gear picture is for: a camera or a lens. */
export type GearKind = "camera" | "lens";

/** The two places in the Gear & settings info pane that plugins fill: above the name and under it. */
export type GearInfoPlace = "picture" | "description";

/** What a host's gear info slot is handed: the place, and which camera or lens is shown. */
export interface GearInfoSlotProps {
  place: GearInfoPlace;
  kind: GearKind;
  name: string;
}

/** Draws a host's slot for a place in the info pane. */
type RenderGearInfoSlot = (props: GearInfoSlotProps) => ReactNode;

/** The host's function that draws its plugins' slot for a place in the info pane, or null for none. */
const GearInfoSlotContext = createContext<RenderGearInfoSlot | null>(null);

/**
 * Gives the Gear & settings info pane, which both apps share, the host's own slot to draw in its
 * picture and description places (`GearInfoSlot`). Each host wraps its pages in it with a function
 * that returns its `<Slot id="gear-info.picture">` or `<Slot id="gear-info.description">`, so the
 * plugins switched on there fill them; without it, the places stay empty.
 */
export function GearInfoSlotProvider({
  render,
  children,
}: {
  render: RenderGearInfoSlot;
  children: ReactNode;
}) {
  return <GearInfoSlotContext value={render}>{children}</GearInfoSlotContext>;
}

/**
 * A place in the Gear & settings info pane for the camera or lens: whatever the host's plugins add
 * there, such as the Gear Pictures plugin's picture of it, or nothing.
 */
export function GearInfoSlot(props: GearInfoSlotProps) {
  const render = useContext(GearInfoSlotContext);
  return render ? render(props) : null;
}
