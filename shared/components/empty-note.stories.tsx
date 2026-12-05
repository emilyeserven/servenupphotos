import type { Meta, StoryObj } from "@storybook/react-vite";
import { EmptyNote, NO_PHOTOS_MATCH } from "#components/empty-note";

const meta = { component: EmptyNote, args: { children: NO_PHOTOS_MATCH } } satisfies Meta<
  typeof EmptyNote
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The note a view shows when no photos match its filters. */
export const Default: Story = {};
