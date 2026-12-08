import { useId, useState } from "react";
import { googleFontsUrl } from "@servenup/appearance-shared/src/utils/appearance";
import {
  familyProblem,
  familyToKeep,
  shownFamily,
} from "@servenup/appearance-shared/src/utils/google-fonts";
import { ErrorNote } from "@servenup/client-pipeline/src/components/error-note";
import { FieldLabel } from "@servenup/client-pipeline/src/components/field-label";
import { Input } from "@servenup/client-pipeline/src/components/ui/input";

/**
 * Loads a Google Font into the pipeline, so the previews draw with it, and says so when Google
 * Fonts has no font by that name. It's remade for each name (its `key`), so the note clears.
 */
function FontLoader({ family }: { family: string }) {
  const [missing, setMissing] = useState(false);
  return (
    <>
      <link rel="stylesheet" href={googleFontsUrl([family])} onError={() => setMissing(true)} />
      {missing && (
        <ErrorNote
          className="text-xs"
          error={`Google Fonts didn't send a font called ${family}. Check its spelling, or that this computer is online.`}
        />
      )}
    </>
  );
}

/**
 * A field for one Google Font, by its name. The name is kept once the field is left or Enter is
 * pressed, so half-typed names aren't looked up; an empty name takes the font off.
 */
export function GoogleFontField({
  label,
  help,
  value,
  onChange,
}: {
  label: string;
  /** What the font is for, shown in a tooltip beside the label. */
  help: string;
  /** The family kept now, or undefined for none. */
  value: string | undefined;
  /** Called with the typed name once it's a family name or empty. */
  onChange: (typed: string) => void;
}) {
  const id = useId();
  const [typed, setTyped] = useState<string | null>(null);
  const text = shownFamily(typed, value);
  const problem = familyProblem(text);
  const keep = () => {
    const name = familyToKeep(typed, value);
    if (name !== undefined) onChange(name);
    if (!problem) setTyped(null);
  };
  const keepOnEnter = (key: string) => {
    if (key === "Enter") keep();
  };
  return (
    <div className="flex w-full flex-col gap-1.5 sm:w-64">
      <FieldLabel htmlFor={id} help={help}>
        {label}
      </FieldLabel>
      <Input
        id={id}
        value={text}
        placeholder="Such as Playfair Display"
        aria-invalid={problem !== undefined}
        onChange={(event) => setTyped(event.target.value)}
        onBlur={keep}
        onKeyDown={(event) => keepOnEnter(event.key)}
      />
      <ErrorNote className="text-xs" error={problem} />
      {value && <FontLoader key={value} family={value} />}
    </div>
  );
}
