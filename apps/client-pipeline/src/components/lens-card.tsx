import { Slot } from "#components/slot";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "#components/ui/card";
import { type LensChoice, manualByRules, savedLensChoice } from "#utils/custom-lens";
import type { FieldRules } from "#utils/field-rules";
import type { CombinedPhoto } from "#utils/group-photos";

interface LensFieldsProps {
  /** The photo's JSON, as saved or as it'll be saved. */
  photo: CombinedPhoto;
  value: LensChoice;
  onChange: (value: LensChoice) => void;
  /** The switched-on plugins' field rules, to tell whether one sets the manual aperture. */
  rules: FieldRules;
  disabled: boolean;
}

/**
 * What plugins add to pick the photo's lens (`photo-page.lens`, such as Custom Lenses' dropdown),
 * and the Manual/unknown aperture box.
 */
export function LensFields({ photo, value, onChange, rules, disabled }: LensFieldsProps) {
  return (
    <div className="flex flex-col gap-3">
      <Slot id="photo-page.lens" value={value} onChange={onChange} disabled={disabled} />
      <ManualAperture
        checked={value.manualAperture}
        byRules={manualByRules(rules, photo, value)}
        disabled={disabled}
        onChange={(manualAperture) => onChange({ ...value, manualAperture })}
      />
    </div>
  );
}

interface ManualApertureProps {
  checked: boolean;
  /** Whether a field rule, such as the chosen custom lens, sets it whatever the box says. */
  byRules: boolean;
  disabled: boolean;
  onChange: (checked: boolean) => void;
}

/** Whether the photo's aperture is manual or unknown, written straight into its JSON. */
function ManualAperture({ checked, byRules, disabled, onChange }: ManualApertureProps) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input
        type="checkbox"
        className="accent-primary size-4"
        checked={checked || byRules}
        disabled={disabled || byRules}
        onChange={(e) => onChange(e.target.checked)}
      />
      Manual/unknown aperture: the photo has no aperture, and the portfolio says so
      {byRules && <span className="text-muted-foreground">(set by its lens or an override)</span>}
    </label>
  );
}

interface NewPhotoLensProps {
  /** The new photo's JSON, with the lens chosen. */
  photo: CombinedPhoto;
  rules: FieldRules;
  onChange: (value: LensChoice) => void;
  /** The JSON has been saved, waiting for Commit. */
  saved: boolean;
}

/** The new photo's lens and manual aperture, saved in its JSON with Save. */
export function NewPhotoLens({ photo, rules, onChange, saved }: NewPhotoLensProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Lens</CardTitle>
        <CardDescription>
          {saved
            ? "Saved with the photo's JSON."
            : "Optional, and saved in the JSON when you save."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <LensFields
          photo={photo}
          value={savedLensChoice(photo)}
          onChange={onChange}
          rules={rules}
          disabled={saved}
        />
      </CardContent>
    </Card>
  );
}
