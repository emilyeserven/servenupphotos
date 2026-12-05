import type { Meta, StoryObj } from "@storybook/react-vite";
import { SkippedEdits } from "#components/skipped-edits";

const meta = { component: SkippedEdits } satisfies Meta<typeof SkippedEdits>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The edits the last save skipped. */
export const Default: Story = {};
