import type { Meta, StoryObj } from "@storybook/react-vite";
import { TagControls } from "#routes/tags/-components/TagControls";

const meta = { component: TagControls, args: { sort: "name", top: false } } satisfies Meta<
  typeof TagControls
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Tags sorted by name. */
export const Default: Story = {};

/** Top tags only, sorted by photo count. */
export const TopByCount: Story = { args: { sort: "count", top: true } };
