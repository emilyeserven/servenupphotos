import type { Meta, StoryObj } from "@storybook/react-vite";
import { GroupAreaButton } from "#components/trip-lines/GroupAreaButton";

const meta = {
  component: GroupAreaButton,
  args: { place: { id: "washington-square-park", name: "Washington Square Park" } },
} satisfies Meta<typeof GroupAreaButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that draws a place's area. */
export const Default: Story = {};
