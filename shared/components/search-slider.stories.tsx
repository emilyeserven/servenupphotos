import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SearchSlider } from "#components/search-slider";

const meta = {
  component: SearchSlider,
  args: {
    id: "story-slider",
    value: 40,
    range: { min: 5, max: 95, step: 5 },
    label: (shown) => `At least ${shown}%`,
    onCommit: fn(),
  },
} satisfies Meta<typeof SearchSlider>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A slider at 40%, with its label. */
export const Default: Story = {};
