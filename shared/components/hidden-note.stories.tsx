import type { Meta, StoryObj } from "@storybook/react-vite";
import { HiddenNote } from "#components/hidden-note";

const meta = { component: HiddenNote, args: { count: 4, noun: "albums" } } satisfies Meta<
  typeof HiddenNote
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** How many choices are hidden. */
export const Default: Story = {};
