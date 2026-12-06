import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { TagNamesCard } from "#routes/tags/-components/TagNamesCard";

const meta = { component: TagNamesCard, args: { onSaved: fn() } } satisfies Meta<
  typeof TagNamesCard
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The tag names card. */
export const Default: Story = {};
