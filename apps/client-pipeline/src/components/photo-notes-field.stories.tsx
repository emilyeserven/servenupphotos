import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PhotoNotesField } from "#components/photo-notes-field";

const meta = {
  component: PhotoNotesField,
  args: { value: "Reshoot at blue hour.", disabled: false, onChange: fn() },
} satisfies Meta<typeof PhotoNotesField>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo with a note. */
export const Default: Story = {};

/** A photo with no note. */
export const Empty: Story = { args: { value: "" } };
