import { Link } from "@tanstack/react-router";
import { type CustomLens, customLenses } from "#queries/lenses";
import { lensFields } from "#utils/lens-rule";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";
import type { PropsOf } from "@servenup/client-pipeline/src/utils/slot-props";

const NO_LENS = "";

/**
 * The Photo page's custom lens dropdown, in its Lens card or section (`photo-page.lens`), with a
 * link to the Custom Lenses page and what the chosen lens writes.
 */
export function CustomLensPicker({ value, onChange, disabled }: PropsOf<"photo-page.lens">) {
  const lenses = customLenses(useCombinedData().data);
  const lens = lenses.find((l) => l.id === value.customLens);
  return (
    <div className="flex flex-col gap-3">
      <p className="text-muted-foreground text-sm">
        <Link to="/lenses" className="text-foreground underline underline-offset-4">
          Custom Lenses
        </Link>{" "}
        lists the custom lenses to pick from.
      </p>
      <select
        aria-label="Custom lens"
        className="border-input bg-background h-9 min-w-0 rounded-md border px-3 text-sm"
        value={value.customLens ?? NO_LENS}
        disabled={disabled}
        onChange={(e) => onChange({ ...value, customLens: e.target.value || null })}
      >
        <option value={NO_LENS}>As the EXIF and camera overrides say</option>
        {lenses.map((l) => (
          <option key={l.id} value={l.id}>
            {l.name}
          </option>
        ))}
        <MissingLens id={value.customLens} known={lens !== undefined} />
      </select>
      <LensWrites lens={lens} />
    </div>
  );
}

/** An option for a lens the photo has that's no longer a custom lens, so the choice still shows. */
function MissingLens({ id, known }: { id: string | null; known: boolean }) {
  if (id === null || known) return null;
  return <option value={id}>{id} (removed)</option>;
}

/** The fields the chosen lens writes over the photo's. */
function LensWrites({ lens }: { lens?: CustomLens }) {
  if (!lens) return null;
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
      {Object.entries(lensFields(lens)).map(([field, to]) => (
        <div key={field} className="contents">
          <dt className="font-medium">{field}</dt>
          <dd className="font-mono text-xs break-all">{JSON.stringify(to)}</dd>
        </div>
      ))}
    </dl>
  );
}
