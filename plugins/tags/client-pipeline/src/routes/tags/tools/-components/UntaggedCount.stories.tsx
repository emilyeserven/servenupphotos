import type { Meta, StoryObj } from "@storybook/react-vite";
import { UntaggedCount } from "#routes/tags/tools/-components/UntaggedCount";

const meta = { component: UntaggedCount } satisfies Meta<typeof UntaggedCount>;

export default meta;

type Story = StoryObj<typeof meta>;

/** How many photos have no tags. */
export const Default: Story = {};
