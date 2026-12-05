import type { Meta, StoryObj } from "@storybook/react-vite";
import { QualityCheckCard } from "#components/quality-check/quality-check-card";

const meta = { component: QualityCheckCard } satisfies Meta<typeof QualityCheckCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Quality Check tool. */
export const Default: Story = {};
