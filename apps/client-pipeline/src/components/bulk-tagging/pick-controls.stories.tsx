import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { CopyPromptButton, PickBar } from "#components/bulk-tagging/pick-controls";

const meta = {
  component: PickBar,
  args: {
    count: "20",
    fallback: 20,
    setCount: fn(),
    picked: false,
    pending: false,
    onPick: fn(),
    onRestart: fn(),
  },
} satisfies Meta<typeof PickBar>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Picking 20 photos. */
export const Default: Story = {};

/** After a pick, offering the next photos. */
export const Picked: Story = { args: { picked: true } };

/** The button that copies the prompt. */
export const CopyPrompt: Story = {
  render: () => (
    <CopyPromptButton label="Copy the prompt" disabled={false} prompt={() => "Tag these photos."} />
  ),
};
