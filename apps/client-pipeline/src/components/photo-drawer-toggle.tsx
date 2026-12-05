import { PanelRightCloseIcon, PanelRightOpenIcon } from "lucide-react";
import { Button } from "#components/ui/button";

/** The button that opens and closes a page's photo drawer, such as the Instagram calendar's or the Bio page's. */
export function PhotoDrawerToggle({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  return (
    <Button variant={open ? "secondary" : "outline"} aria-pressed={open} onClick={onToggle}>
      {open ? <PanelRightCloseIcon /> : <PanelRightOpenIcon />}
      Photos
    </Button>
  );
}
