import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { TimelineDisplayOptions } from "#components/timeline-display-options";
import { DEFAULT_TIMELINE_DISPLAY } from "#utils/timeline-display";

const meta = {
  component: TimelineDisplayOptions,
  args: { display: DEFAULT_TIMELINE_DISPLAY, onChange: fn() },
} satisfies Meta<typeof TimelineDisplayOptions>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Timeline's display options. */
export const Default: Story = {};
