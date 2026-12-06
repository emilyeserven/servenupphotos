import { describedTags, tagsToDescribe } from "#routes/tags/tools/-utils/tag-description-prompt";
import type { Group } from "@servenup/client-pipeline/src/queries/organize";
import { Segmented } from "@servenup/shared/components/Segmented";

/**
 * What Tag descriptions does with a batch: describe tags without a description, rewrite the
 * descriptions tags have, or judge them and suggest new ones for those that aren't good.
 */
export type DescriptionMode = "describe" | "rewrite" | "judge";

const MODES: { value: DescriptionMode; label: string }[] = [
  { value: "describe", label: "Describe new" },
  { value: "rewrite", label: "Rewrite" },
  { value: "judge", label: "Judge" },
];

/** The tags a batch in `mode` comes from, by ID, leaving out the ones in `skip`. */
export function modeTags(mode: DescriptionMode, tags: Group[], skip: ReadonlySet<string>): Group[] {
  return mode === "describe" ? tagsToDescribe(tags, skip) : describedTags(tags, skip);
}

interface DescriptionModePickerProps {
  value: DescriptionMode;
  onChange: (mode: DescriptionMode) => void;
}

/** Picks whether to describe tags without a description, or rewrite or judge the ones tags have. */
export function DescriptionModePicker({ value, onChange }: DescriptionModePickerProps) {
  return (
    <div className="self-start">
      <Segmented label="What to do" options={MODES} value={value} onChange={onChange} />
    </div>
  );
}
