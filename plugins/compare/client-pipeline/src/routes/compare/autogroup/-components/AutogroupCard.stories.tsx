import type { Meta, StoryObj } from "@storybook/react-vite";
import { AutogroupCard } from "#routes/compare/autogroup/-components/AutogroupCard";

const meta = { component: AutogroupCard } satisfies Meta<typeof AutogroupCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Autogroup tool. */
export const Default: Story = {};
