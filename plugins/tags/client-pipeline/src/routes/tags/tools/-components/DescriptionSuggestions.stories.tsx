import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { Suggestions } from "#routes/tags/tools/-components/DescriptionSuggestions";

const meta = {
  component: Suggestions,
  args: {
    suggestions: ["Narrow lanes between buildings.", "Back streets too small for cars."],
    text: "Narrow lanes between buildings.",
    disabled: false,
    onPick: fn(),
  },
} satisfies Meta<typeof Suggestions>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Other wordings to pick from. */
export const Default: Story = {};
