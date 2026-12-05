import type { Meta, StoryObj } from "@storybook/react-vite";
import { PhotoComment } from "#components/photo-comment";

const meta = {
  component: PhotoComment,
  args: {
    comment:
      "We got up before sunrise to have the gates to ourselves, and by the time we reached the top the city was waking up below us. The light through the gates turned everything orange.",
    className: "w-80",
  },
} satisfies Meta<typeof PhotoComment>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A long comment cut to two lines, which opens in full when clicked. */
export const Default: Story = {};

/** The comment cut to one line. */
export const OneLine: Story = { args: { lines: 1 } };
