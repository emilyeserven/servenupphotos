import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { DrawerFilters } from "#routes/books/$id/-components/DrawerFilters";

const meta = {
  component: DrawerFilters,
  args: {
    tags: ["japan", "architecture", "rural"],
    layouts: [
      { id: "full", label: "Full" },
      { id: "pair-left", label: "Pair" },
    ],
    state: {
      tag: null,
      onTag: fn(),
      layout: null,
      onLayout: fn(),
      showUsed: true,
      onShowUsed: fn(),
    },
  },
} satisfies Meta<typeof DrawerFilters>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The drawer's filters by tag and layout. */
export const Default: Story = {};
