import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { AreaSearch } from "#components/area-search";

const meta = {
  component: AreaSearch,
  args: { initial: "Osaka Castle", onPick: fn() },
} satisfies Meta<typeof AreaSearch>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Searching OpenStreetMap for a place's area. */
export const Default: Story = {};
