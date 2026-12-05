import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PageError } from "#components/page-error";

const meta = {
  component: PageError,
  args: { error: new Error("Couldn't load the photo data."), reset: fn() },
} satisfies Meta<typeof PageError>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The site's error card with **Try again**. */
export const Default: Story = {};
