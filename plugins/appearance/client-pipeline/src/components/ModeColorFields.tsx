import { TriangleAlertIcon } from "lucide-react";
import { useId } from "react";
import {
  type Mode,
  type ModeColors,
  READABLE_CONTRAST,
  contrast,
} from "@servenup/appearance-shared/src/utils/appearance";
import { FieldLabel } from "@servenup/client-pipeline/src/components/field-label";

/** Each of a side's three colors with its name and what it colors, in the order they're listed. */
const FIELDS: { key: keyof ModeColors; label: string; help: string }[] = [
  { key: "background", label: "Background", help: "The page behind everything." },
  {
    key: "text",
    label: "Text",
    help: "Titles and writing. Lines and quiet text are mixed from it.",
  },
  { key: "accent", label: "Accent", help: "Main buttons and the chosen choice of a control." },
];

/** One color with its picker and its hex value beside it. */
function ColorField({
  field,
  value,
  onChange,
}: {
  field: (typeof FIELDS)[number];
  value: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-center gap-3">
      <input
        id={id}
        type="color"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="border-input h-9 w-14 shrink-0 cursor-pointer rounded-md border"
      />
      <FieldLabel htmlFor={id} help={field.help}>
        {field.label}
      </FieldLabel>
      <span className="text-muted-foreground font-mono text-xs">{value}</span>
    </div>
  );
}

/** A warning while the text is too close to the background to read comfortably. */
function ContrastNote({ colors }: { colors: ModeColors }) {
  const ratio = contrast(colors.text, colors.background);
  if (ratio >= READABLE_CONTRAST) return null;
  return (
    <p
      className="flex items-start gap-1.5 text-xs text-amber-700 dark:text-amber-400"
      role="status"
    >
      <TriangleAlertIcon className="mt-0.5 size-3.5 shrink-0" aria-hidden />
      The text is hard to read on this background (contrast {ratio.toFixed(1)} to 1; aim for{" "}
      {READABLE_CONTRAST} or more).
    </p>
  );
}

/**
 * The three colors of the light or the dark side of the portfolio's look, each with a color
 * picker, and a warning while the text doesn't stand out from the background.
 */
export function ModeColorFields({
  mode,
  colors,
  onChange,
}: {
  /** Which side these colors are for, to name the group for screen readers. */
  mode: Mode;
  colors: ModeColors;
  /** Called with all three colors when one changes. */
  onChange: (colors: ModeColors) => void;
}) {
  return (
    <div
      role="group"
      aria-label={mode === "light" ? "Light colors" : "Dark colors"}
      className="flex w-full flex-col gap-3 lg:w-72 lg:shrink-0"
    >
      {FIELDS.map((field) => (
        <ColorField
          key={field.key}
          field={field}
          value={colors[field.key]}
          onChange={(value) => onChange({ ...colors, [field.key]: value })}
        />
      ))}
      <ContrastNote colors={colors} />
    </div>
  );
}
