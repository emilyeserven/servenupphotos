/** The keys of a key press that say which way to step. */
export interface StepKey {
  key: string;
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
}

const STEPS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };

/** How many steps a key press takes, such as days on the Instagram plugin's Social Feed or photos in the Gallery's lightbox: -1 for ←, 1 for →, 0 for anything else or with a modifier. */
export function arrowStep({ key, altKey, ctrlKey, metaKey, shiftKey }: StepKey): number {
  if (altKey || ctrlKey || metaKey || shiftKey) return 0;
  return STEPS[key] ?? 0;
}
