import type { Meta, StoryObj } from "@storybook/react-vite";
import { FindNearDuplicates } from "#routes/compare/-components/FindNearDuplicates";

const meta = { component: FindNearDuplicates } satisfies Meta<typeof FindNearDuplicates>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that finds photos that look alike. */
export const Default: Story = {};
