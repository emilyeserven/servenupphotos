import type { Meta, StoryObj } from "@storybook/react-vite";
import { MissingPhotos } from "#routes/books/import/-components/MissingPhotos";

const meta = {
  component: MissingPhotos,
  args: {
    missing: [
      {
        page: 12,
        printedTitle: "Lanterns",
        description: "Red lanterns down a narrow street at night.",
      },
      { page: null, printedTitle: "", description: "A cat asleep on a temple step." },
    ],
  },
} satisfies Meta<typeof MissingPhotos>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The printed photos that aren't on the website. */
export const Default: Story = {};
