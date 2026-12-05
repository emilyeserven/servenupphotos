import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PhotoScopeToggle } from "#components/photo-scope-toggle";

const meta = {
  component: PhotoScopeToggle,
  args: { label: "Photos", value: "all", onChange: fn() },
} satisfies Meta<typeof PhotoScopeToggle>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Every photo. */
export const Default: Story = {};

/** Only the drafts. */
export const Drafts: Story = { args: { value: "drafts" } };
