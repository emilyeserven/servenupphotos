import type { Meta, StoryObj } from "@storybook/react-vite";
import { PrintRatingBadge } from "#routes/printing/-components/PrintRatingBadge";

const meta = {
  component: PrintRatingBadge,
  args: {
    check: {
      ppi: 312,
      rating: "excellent",
      paper: { width: 6, height: 4 },
      cropped: 0,
      blank: 0.03,
    },
  },
} satisfies Meta<typeof PrintRatingBadge>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo that prints excellently at the size. */
export const Excellent: Story = {};

/** A photo too small for the size. */
export const Poor: Story = {
  args: {
    check: { ppi: 96, rating: "poor", paper: { width: 30, height: 20 }, cropped: 0, blank: 0 },
  },
};
