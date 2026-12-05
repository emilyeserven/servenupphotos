import type { Meta, StoryObj } from "@storybook/react-vite";
import { PhotoBooksList } from "#routes/books/-components/PhotoBooksList";

const meta = {
  component: PhotoBooksList,
  parameters: { route: { path: "/books/" } },
} satisfies Meta<typeof PhotoBooksList>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Every photo book, with the form for a new one. */
export const Default: Story = {};
