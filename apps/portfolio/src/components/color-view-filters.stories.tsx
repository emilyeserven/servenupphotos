import type { Meta, StoryObj } from "@storybook/react-vite";
import { ColorViewFilters } from "#components/color-view-filters";

const meta = { component: ColorViewFilters, args: { vivid: 30 } } satisfies Meta<
  typeof ColorViewFilters
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Color page's own filters, with a vividness set. */
export const Default: Story = {};
