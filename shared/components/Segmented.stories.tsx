import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { Segmented } from "#components/Segmented";

const meta = {
  component: Segmented,
  args: {
    label: "Sort",
    options: [
      { value: "newest", label: "Newest" },
      { value: "oldest", label: "Oldest" },
      { value: "title", label: "Title" },
    ],
    value: "newest",
    onChange: fn(),
  },
} satisfies Meta<typeof Segmented<string>>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Three choices with the first picked. */
export const Default: Story = {};
