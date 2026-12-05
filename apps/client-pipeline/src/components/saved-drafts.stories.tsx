import type { Meta, StoryObj } from "@storybook/react-vite";
import { SavedDrafts } from "#components/saved-drafts";

const meta = { component: SavedDrafts } satisfies Meta<typeof SavedDrafts>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The saved drafts. */
export const Default: Story = {};

/** Beside another list. */
export const Alongside: Story = { args: { alongside: true } };
