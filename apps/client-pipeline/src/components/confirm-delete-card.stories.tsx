import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ConfirmDeleteCard } from "#components/confirm-delete-card";

const meta = {
  component: ConfirmDeleteCard,
  args: {
    action: "Delete photo",
    description: "Deletes the photo's JSON and its images in R2.",
    question: "Delete DSCF4800.jpg?",
    note: "This can't be undone.",
    children: <p className="text-sm">DSCF4800.jpg</p>,
    remove: { isPending: false, error: null, reset: fn(), run: fn() },
  },
} satisfies Meta<typeof ConfirmDeleteCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The card before deleting. */
export const Default: Story = {};

/** While it's deleting. */
export const Pending: Story = {
  args: { remove: { isPending: true, error: null, reset: fn(), run: fn() } },
};

/** When deleting failed. */
export const Failed: Story = {
  args: {
    remove: {
      isPending: false,
      error: new Error("R2 couldn't be reached."),
      reset: fn(),
      run: fn(),
    },
  },
};
