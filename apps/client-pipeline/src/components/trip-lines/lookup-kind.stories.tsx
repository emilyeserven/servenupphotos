import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { LookupKind } from "#components/trip-lines/lookup-kind";

const meta = {
  component: LookupKind,
  args: { mode: "train", kind: "subway", disabled: false, onKind: fn() },
} satisfies Meta<typeof LookupKind>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Looking up subway lines. */
export const Default: Story = {};
