import type { Meta, StoryObj } from "@storybook/react-vite";
import { Skeleton } from "#components/ui/skeleton";

const meta = { component: Skeleton, args: { className: "h-24 w-64" } } satisfies Meta<
  typeof Skeleton
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A gray block standing in for something still loading. */
export const Default: Story = {};
