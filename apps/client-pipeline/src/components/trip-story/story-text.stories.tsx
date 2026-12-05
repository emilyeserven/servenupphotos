import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { StoryText } from "#components/trip-story/story-text";

const meta = {
  component: StoryText,
  args: {
    label: "Intro",
    addLabel: "Add an intro",
    value: "A slow first day in Kyoto.",
    onChange: fn(),
  },
} satisfies Meta<typeof StoryText>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Some written text. */
export const Default: Story = {};

/** No text yet. */
export const Empty: Story = { args: { value: "" } };
