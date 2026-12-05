import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ProfilePicker } from "#components/ProfilePicker";

const meta = {
  component: ProfilePicker,
  args: { value: "", onChange: fn() },
} satisfies Meta<typeof ProfilePicker>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The default profile picked, with the saved one to choose. */
export const Default: Story = {};

/** Another saved profile picked. */
export const Other: Story = { args: { value: "photo-editor" } };
