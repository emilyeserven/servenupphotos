import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { StyleOptions } from "#components/describe-style/style-options";

const meta = {
  component: StyleOptions,
  args: {
    count: "12",
    matching: 240,
    onCount: fn(),
    shuffled: false,
    onShuffle: fn(),
    onSpread: fn(),
    publishedOnly: true,
    onPublishedOnly: fn(),
  },
} satisfies Meta<typeof StyleOptions>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Choosing which photos to describe. */
export const Default: Story = {};
