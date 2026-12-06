import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { TableViewMenu } from "#components/TableViewMenu";

const meta = {
  component: TableViewMenu,
  args: { size: "small", onSizeChange: fn(), placeDetail: "city", onPlaceDetailChange: fn() },
} satisfies Meta<typeof TableViewMenu>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Table view's View menu. */
export const Default: Story = {};
