import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { InfoButton } from "#components/info-button";

const meta = {
  component: InfoButton,
  args: { open: false, label: "About vividness", onClick: fn() },
} satisfies Meta<typeof InfoButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The (i) button while its info is closed. */
export const Closed: Story = {};

/** The (i) button while its info is open. */
export const Open: Story = { args: { open: true } };
