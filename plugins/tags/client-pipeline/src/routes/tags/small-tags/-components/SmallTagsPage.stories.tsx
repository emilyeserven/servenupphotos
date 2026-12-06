import type { Meta, StoryObj } from "@storybook/react-vite";
import { SmallTagsPage } from "#routes/tags/small-tags/-components/SmallTagsPage";

const meta = { component: SmallTagsPage } satisfies Meta<typeof SmallTagsPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Small Tags page. */
export const Default: Story = {};
