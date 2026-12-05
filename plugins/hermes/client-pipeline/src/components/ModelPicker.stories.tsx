import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ModelPicker } from "#components/ModelPicker";
import { DEFAULT_PICK } from "#utils/hermes-pick";

const meta = {
  component: ModelPicker,
  args: { profile: "", value: DEFAULT_PICK, onChange: fn() },
} satisfies Meta<typeof ModelPicker>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The models of the default profile, on Hermes's default. */
export const Default: Story = {};
