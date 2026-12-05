import type { Meta, StoryObj } from "@storybook/react-vite";
import { PickSimilarCard } from "#routes/related-photos/-components/PickSimilarCard";

const meta = { component: PickSimilarCard } satisfies Meta<typeof PickSimilarCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Choosing a photo, then its related photos by hand. */
export const Default: Story = {};
