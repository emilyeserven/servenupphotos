import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ReEditCard, ReEditMark } from "#components/re-edit-card";

const meta = {
  component: ReEditCard,
  args: {
    value: { marked: true, reason: "Too dark in the shadows." },
    onChange: fn(),
    disabled: false,
  },
} satisfies Meta<typeof ReEditCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo marked to edit again. */
export const Default: Story = {};

/** A photo not marked. */
export const Unmarked: Story = { args: { value: { marked: false, reason: "" } } };

/** The mark on a photo's tile. */
export const Mark: Story = {
  render: () => (
    <ReEditMark data={{ reEdit: { reason: "Too dark in the shadows.", date: "2026-11-30" } }} />
  ),
};
