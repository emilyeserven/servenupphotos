import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { useTagPaste } from "#components/pasted-tags";

/** A box that takes a pasted list of tags, with the summary of what pasting did. */
function TagPasteBox() {
  const [tags, setTags] = useState<string[]>(["canal"]);
  const { onPaste, summary } = useTagPaste(tags, setTags);
  return (
    <div className="flex flex-col gap-2 text-sm">
      <input
        className="rounded-md border px-2 py-1"
        placeholder="Paste tags, separated by commas"
        onPaste={onPaste}
      />
      <p>Tags: {tags.join(", ")}</p>
      {summary}
    </div>
  );
}

const meta = { component: TagPasteBox } satisfies Meta<typeof TagPasteBox>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Pasting a list of tags. */
export const Default: Story = {};
