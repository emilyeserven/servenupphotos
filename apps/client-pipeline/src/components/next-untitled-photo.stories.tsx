import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { NextUntitledPhoto } from "#components/next-untitled-photo";

const meta = { component: NextUntitledPhoto, args: { onNavigate: fn() } } satisfies Meta<
  typeof NextUntitledPhoto
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The link to the next photo without a title. */
export const Default: Story = {};
