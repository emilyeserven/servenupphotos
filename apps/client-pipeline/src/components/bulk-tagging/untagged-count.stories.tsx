import type { Meta, StoryObj } from "@storybook/react-vite";
import { UntaggedCount } from "#components/bulk-tagging/untagged-count";

const meta = { component: UntaggedCount } satisfies Meta<typeof UntaggedCount>;

export default meta;

type Story = StoryObj<typeof meta>;

/** How many photos have no tags. */
export const Default: Story = {};
