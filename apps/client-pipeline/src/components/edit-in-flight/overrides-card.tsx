import type { ReactNode } from "react";
import { type LensSettings } from "#components/edit-in-flight/lens-edit";
import { Slot } from "#components/slot";
import { Button } from "#components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "#components/ui/card";
import { overrideChanges } from "#utils/field-rules";
import type { CombinedPhoto } from "#utils/group-photos";

interface OverridesCardProps {
  /** The photo's JSON as last saved, with the lens and manual aperture chosen on the page. */
  photo: CombinedPhoto;
  settings: LensSettings;
  /** Whether the overrides are applied to the edit. */
  applied: boolean;
  /** Whether picking another lens applied them, so they can't be left out. */
  forced: boolean;
  onApply: (apply: boolean) => void;
  disabled: boolean;
  /** The Lens section, shown first in the card. */
  children: ReactNode;
}

/**
 * What the switched-on plugins' field rules (such as Camera Overrides') and the photo's custom lens
 * would change in its JSON, as they stand now, with a button putting those changes into the edit for
 * Save changes to write, under the photo's collapsible Lens section.
 */
export function OverridesCard({
  photo,
  settings,
  applied,
  forced,
  onApply,
  disabled,
  children,
}: OverridesCardProps) {
  const changes = overrideChanges(settings.rules, settings.lenses, photo);
  const fields = Object.entries(changes);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Lens and overrides</CardTitle>
        <CardDescription>
          <Status changes={fields.length} /> <Slot id="photo-page.overrides" />
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {children}
        {fields.length > 0 && (
          <>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              {fields.map(([field, to]) => (
                <div key={field} className="contents">
                  <dt className="font-medium">{field}</dt>
                  <dd className="font-mono text-xs break-all">
                    {JSON.stringify(photo[field] ?? null)} → {JSON.stringify(to)}
                  </dd>
                </div>
              ))}
            </dl>
            <ApplyButton
              applied={applied}
              disabled={disabled || forced}
              onClick={() => onApply(!applied)}
            />
          </>
        )}
      </CardContent>
    </Card>
  );
}

/** Whether the overrides and the custom lens change anything in the photo. */
function Status({ changes }: { changes: number }) {
  if (changes === 0)
    return <>The photo already has its overrides and custom lens, if it has any.</>;
  return (
    <>
      The overrides and the photo&apos;s custom lens change these fields from what the JSON has;
      picking another lens applies them.
    </>
  );
}

function ApplyButton({
  applied,
  disabled,
  onClick,
}: {
  applied: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant={applied ? "outline" : "default"} disabled={disabled} onClick={onClick}>
        {applied ? "Don't apply" : "Apply overrides"}
      </Button>
      {applied && <span className="text-muted-foreground text-sm">Save changes writes them.</span>}
    </div>
  );
}
