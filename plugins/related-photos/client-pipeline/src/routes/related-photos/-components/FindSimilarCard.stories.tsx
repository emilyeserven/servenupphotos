import type { Meta, StoryObj } from "@storybook/react-vite";
import { FindSimilarCard } from "#routes/related-photos/-components/FindSimilarCard";

const meta = { component: FindSimilarCard } satisfies Meta<typeof FindSimilarCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Finding every photo's related photos automatically. */
export const Default: Story = {};
