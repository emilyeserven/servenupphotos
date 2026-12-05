import type { Meta, StoryObj } from "@storybook/react-vite";
import { ConnectionStatus } from "#components/connection-status";

const meta = {
  component: ConnectionStatus,
  args: { state: { ok: true, message: "Connected to the bucket." } },
} satisfies Meta<typeof ConnectionStatus>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A test that worked. */
export const Ok: Story = {};

/** A test that failed. */
export const Failed: Story = { args: { state: { ok: false, message: "The key was refused." } } };

/** A test still going. */
export const Pending: Story = { args: { state: "pending" } };
