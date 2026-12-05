import type { Meta, StoryObj } from "@storybook/react-vite";
import { JsonCodeBlock } from "#components/json-code-block";
import { storyCombinedPhotos } from "#utils/story-data";

const meta = {
  component: JsonCodeBlock,
  args: { value: storyCombinedPhotos[0], title: "DSCF4800.json" },
} satisfies Meta<typeof JsonCodeBlock>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo's JSON with a Copy button. */
export const Default: Story = {};
