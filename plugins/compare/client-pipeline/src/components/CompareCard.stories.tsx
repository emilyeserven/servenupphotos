import type { Meta, StoryObj } from "@storybook/react-vite";
import { CompareCard } from "#components/CompareCard";

const meta = { component: CompareCard } satisfies Meta<typeof CompareCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Dashboard's card of compare groups waiting for a pick, from the /api fixtures. */
export const Default: Story = {};
