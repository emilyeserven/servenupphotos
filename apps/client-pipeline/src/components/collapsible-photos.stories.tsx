import type { Meta, StoryObj } from "@storybook/react-vite";
import { CollapsiblePhotos } from "#components/collapsible-photos";

const meta = {
  component: CollapsiblePhotos,
  args: { count: 24, children: <p className="text-sm">The photos' grid.</p> },
} satisfies Meta<typeof CollapsiblePhotos>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A group of photos behind a Show button. */
export const Default: Story = {};
