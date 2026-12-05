import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { TagButton, TagChips } from "#routes/books/$id/-components/TagButton";

const meta = {
  component: TagButton,
  args: {
    name: "Kyoto",
    tags: ["japan"],
    all: ["japan", "architecture", "rural"],
    onChange: fn(),
  },
} satisfies Meta<typeof TagButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that tags a page. */
export const Default: Story = {};

/** With its label. */
export const Labeled: Story = { args: { labeled: true } };

/** A page's tags as chips. */
export const Chips: Story = {
  render: () => <TagChips tags={["japan", "rural"]} onRemove={fn()} />,
};
