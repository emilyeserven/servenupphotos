import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { GenrePickWhichChoice } from "#routes/genres/suggestions/-components/GenrePickWhich";

const meta = {
  component: GenrePickWhichChoice,
  args: { value: { reassign: false, genre: "" }, onChange: fn() },
} satisfies Meta<typeof GenrePickWhichChoice>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Photos without a genre. */
export const Default: Story = {};

/** Photos in one genre, to sort again. */
export const Reassign: Story = { args: { value: { reassign: true, genre: "street" } } };
