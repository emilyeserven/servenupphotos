import type { Meta, StoryObj } from "@storybook/react-vite";
import { GridViewOptions } from "#components/grid-view-options";

const meta = {
  component: GridViewOptions,
  args: { view: "natural", size: "medium", info: true, ordered: false },
} satisfies Meta<typeof GridViewOptions>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Natural view's options. */
export const Natural: Story = {};

/** The Square view's options. */
export const Square: Story = { args: { view: "square", ordered: undefined } };
