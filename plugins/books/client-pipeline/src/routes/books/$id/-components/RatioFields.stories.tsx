import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { RatioFields } from "#routes/books/$id/-components/RatioFields";

const meta = {
  component: RatioFields,
  args: { ratio: { width: 5, height: 7 }, onChange: fn() },
} satisfies Meta<typeof RatioFields>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A layout's photo ratio, with common ones to pick. */
export const Default: Story = {};
