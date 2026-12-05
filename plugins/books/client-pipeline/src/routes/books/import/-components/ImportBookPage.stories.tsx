import type { Meta, StoryObj } from "@storybook/react-vite";
import { ImportBookPage } from "#routes/books/import/-components/ImportBookPage";

const meta = {
  component: ImportBookPage,
  parameters: { route: { path: "/books/import" } },
} satisfies Meta<typeof ImportBookPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Import Book page: the prompt for an LLM, and the box for its answer. */
export const Default: Story = {};
