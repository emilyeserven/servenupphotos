import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { HermesPickers } from "#components/HermesPickers";
import { DEFAULT_PICK } from "#utils/hermes-pick";

const meta = {
  component: HermesPickers,
  args: { value: DEFAULT_PICK, onChange: fn() },
} satisfies Meta<typeof HermesPickers>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The profile and model pickers, on Hermes's defaults. */
export const Default: Story = {};

/** Off while a prompt is being sent. */
export const Disabled: Story = { args: { disabled: true } };
