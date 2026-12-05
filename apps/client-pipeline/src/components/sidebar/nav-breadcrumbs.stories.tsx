import type { Meta, StoryObj } from "@storybook/react-vite";
import { NavBreadcrumbs } from "#components/sidebar/nav-breadcrumbs";

const meta = {
  component: NavBreadcrumbs,
  parameters: { route: { path: "/update-data/$section", url: "/update-data/colors" } },
} satisfies Meta<typeof NavBreadcrumbs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The breadcrumbs on an Update Data section. */
export const Default: Story = {};
