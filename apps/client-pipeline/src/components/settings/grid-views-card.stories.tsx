import type { Meta, StoryObj } from "@storybook/react-vite";
import { GridViewsCard } from "#components/settings/grid-views-card";

const meta = { component: GridViewsCard } satisfies Meta<typeof GridViewsCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Grid views card, with each view's checkbox. */
export const Default: Story = {};
