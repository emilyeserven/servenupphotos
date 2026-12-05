import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { NewEntryForm } from "#components/new-entry-form";

const meta = {
  component: NewEntryForm,
  args: {
    label: "Album name",
    placeholder: "Japan 2024",
    submit: "Make album",
    pending: false,
    error: null,
    onMake: fn(),
    onCancel: fn(),
  },
} satisfies Meta<typeof NewEntryForm>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Making a new album. */
export const Default: Story = {};

/** When making it failed. */
export const Failed: Story = {
  args: { error: new Error("An album with that name already exists.") },
};
