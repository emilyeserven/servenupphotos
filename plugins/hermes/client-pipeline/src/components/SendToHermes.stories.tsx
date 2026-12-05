import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SendToHermes } from "#components/SendToHermes";

const meta = {
  component: SendToHermes,
  args: {
    feature: "Bulk tagging",
    prompt: () => "Tag these photos.",
    disabled: false,
    onAnswer: fn(),
  },
} satisfies Meta<typeof SendToHermes>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Send to Hermes under a page's prompt, with its profile and model pickers. */
export const Default: Story = {};

/** Off while the prompt can't be made yet. */
export const Disabled: Story = { args: { disabled: true } };
