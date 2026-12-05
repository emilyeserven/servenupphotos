import type { Meta, StoryObj } from "@storybook/react-vite";
import { CaptionRuns } from "#components/caption-runs";

const meta = {
  component: CaptionRuns,
  args: { text: "Fushimi Inari Taisha 伏見稲荷大社, Kyoto" },
} satisfies Meta<typeof CaptionRuns>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A caption mixing Latin and Japanese text. */
export const Default: Story = {};
