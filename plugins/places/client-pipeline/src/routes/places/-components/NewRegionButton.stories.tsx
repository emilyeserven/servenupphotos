import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { NewRegionButton } from "#routes/places/-components/NewRegionButton";

const meta = { component: NewRegionButton, args: { onNew: fn() } } satisfies Meta<
  typeof NewRegionButton
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The New menu for a country, state, city or place. */
export const Default: Story = {};
