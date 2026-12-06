import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PhotoDrawerToggle } from "#components/photo-drawer-toggle";

const meta = {
  component: PhotoDrawerToggle,
  args: { open: false, onToggle: fn() },
} satisfies Meta<typeof PhotoDrawerToggle>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The drawer closed. */
export const Closed: Story = {};

/** The drawer open. */
export const Open: Story = { args: { open: true } };
