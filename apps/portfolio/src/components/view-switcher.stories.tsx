import type { Meta, StoryObj } from "@storybook/react-vite";
import { TILE_SHAPES, ViewSwitcher } from "#components/view-switcher";

const meta = {
  component: ViewSwitcher<"square" | "natural">,
  args: { choices: TILE_SHAPES, mode: "square" },
} satisfies Meta<typeof ViewSwitcher<"square" | "natural">>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Square tiles picked. */
export const Default: Story = {};
