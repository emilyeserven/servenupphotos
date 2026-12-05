import type { Meta, StoryObj } from "@storybook/react-vite";
import { JsonDiffBlock } from "#components/json-diff-block";
import { storyCombinedPhotos } from "#utils/story-data";

const base = storyCombinedPhotos[0]!;

const meta = {
  component: JsonDiffBlock,
  args: { value: { ...base, title: "A new title", tags: ["canal"] }, base, title: "DSCF4800.json" },
} satisfies Meta<typeof JsonDiffBlock>;

export default meta;

type Story = StoryObj<typeof meta>;

/** What a save changed in a photo's JSON. */
export const Default: Story = {};
