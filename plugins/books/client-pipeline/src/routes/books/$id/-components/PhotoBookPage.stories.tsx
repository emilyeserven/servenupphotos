import type { Meta, StoryObj } from "@storybook/react-vite";
import { PhotoBookPage } from "#routes/books/$id/-components/PhotoBookPage";

const meta = {
  component: PhotoBookPage,
  args: { id: "sample-book", part: "pages" },
  parameters: { route: { path: "/books/$id/$part", url: "/books/sample-book/pages" } },
} satisfies Meta<typeof PhotoBookPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The sample book's Photo Pages tab. */
export const Pages: Story = {};

/** A book that isn't there. */
export const Missing: Story = { args: { id: "no-such-book" } };
