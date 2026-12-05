import type { Meta, StoryObj } from "@storybook/react-vite";
import { ShowInGrid } from "#components/show-in-grid";

const meta = { component: ShowInGrid, args: { filter: { city: "Kyoto" } } } satisfies Meta<
  typeof ShowInGrid
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The link that opens the Grid filtered to Kyoto. */
export const Default: Story = {};
