import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SpotlightPlacement } from "#routes/site-spotlight/-components/SpotlightPlacement";

const meta = {
  component: SpotlightPlacement,
  args: { placement: { x: 0.5, y: 0.5 }, onPick: fn() },
} satisfies Meta<typeof SpotlightPlacement>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Placed in the middle. */
export const Default: Story = {};

/** No placement chosen. */
export const None: Story = { args: { placement: null } };
