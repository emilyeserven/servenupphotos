import type { Meta, StoryObj } from "@storybook/react-vite";
import { Separator } from "#components/ui/separator";

const meta = { component: Separator } satisfies Meta<typeof Separator>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A line between two blocks. */
export const Horizontal: Story = {
  render: () => (
    <div className="max-w-sm text-sm">
      <p>Above</p>
      <Separator className="my-2" />
      <p>Below</p>
    </div>
  ),
};

/** A line between two items in a row. */
export const Vertical: Story = {
  render: () => (
    <div className="flex h-5 items-center gap-2 text-sm">
      Gallery
      <Separator orientation="vertical" />
      Albums
    </div>
  ),
};
