import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { BookNameRow } from "#routes/books/$id/-components/BookNameRow";

const meta = {
  component: BookNameRow,
  args: {
    name: "Fujifilm X-T5",
    photos: 42,
    value: "X-T5",
    placeholder: "Fujifilm X-T5",
    label: "Name in the book",
    note: "",
    onChange: fn(),
  },
} satisfies Meta<typeof BookNameRow>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A camera's name, shortened for the book. */
export const Default: Story = {};
