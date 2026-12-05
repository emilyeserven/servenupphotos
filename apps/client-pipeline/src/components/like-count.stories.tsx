import type { Meta, StoryObj } from "@storybook/react-vite";
import { LikeCount } from "#components/like-count";

const meta = { component: LikeCount, args: { count: 7 } } satisfies Meta<typeof LikeCount>;

export default meta;

type Story = StoryObj<typeof meta>;

/** How many likes a photo has. */
export const Default: Story = {};
