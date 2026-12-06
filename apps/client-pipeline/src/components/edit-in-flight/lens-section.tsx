import { ChevronRightIcon } from "lucide-react";
import { LensFields } from "#components/lens-card";
import { type LensChoice } from "#utils/custom-lens";
import type { FieldRules } from "#utils/field-rules";
import type { CombinedPhoto } from "#utils/group-photos";

interface LensSectionProps {
  /** The photo's JSON as last saved. */
  photo: CombinedPhoto;
  value: LensChoice;
  onChange: (value: LensChoice) => void;
  rules: FieldRules;
  /** Whether it starts open, as it does when the saved photo has a custom lens or a manual aperture. */
  defaultOpen: boolean;
  disabled: boolean;
}

/**
 * The saved photo's lens (such as its custom lens) and manual aperture, under a Lens heading that
 * collapses them, inside the Lens and overrides card.
 */
export function LensSection({
  photo,
  value,
  onChange,
  rules,
  defaultOpen,
  disabled,
}: LensSectionProps) {
  return (
    <details open={defaultOpen} className="group/lens flex flex-col">
      <summary className="hover:bg-muted/50 -mx-2 flex cursor-pointer list-none items-center gap-2 rounded-lg px-2 py-1 [&::-webkit-details-marker]:hidden">
        <ChevronRightIcon
          className="text-muted-foreground size-4 transition-transform group-open/lens:rotate-90"
          aria-hidden
        />
        <span className="text-sm font-medium">Lens</span>
      </summary>
      <div className="mt-3 flex flex-col gap-3">
        <p className="text-muted-foreground text-sm">
          Saving changes writes it, with the overrides, over the JSON.
        </p>
        <LensFields
          photo={photo}
          value={value}
          onChange={onChange}
          rules={rules}
          disabled={disabled}
        />
      </div>
    </details>
  );
}
