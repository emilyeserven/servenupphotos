import type { Meta, StoryObj } from "@storybook/react-vite";
import { SmallTagsPage } from "#components/small-tags/page";

const meta = { component: SmallTagsPage } satisfies Meta<typeof SmallTagsPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Small Tags page. */
export const Default: Story = {};
