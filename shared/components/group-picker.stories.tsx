import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { GroupPicker } from "#components/group-picker";
import { photos } from "#utils/all-photos";

const meta = {
  component: GroupPicker,
  args: { facet: photos, filters: {}, setFilters: fn() },
} satisfies Meta<typeof GroupPicker>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Groups button with nothing set. */
export const Default: Story = {};
