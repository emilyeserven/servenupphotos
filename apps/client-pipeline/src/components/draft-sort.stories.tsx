import type { Meta, StoryObj } from "@storybook/react-vite";
import { DraftSortToggle } from "#components/draft-sort";

const meta = { component: DraftSortToggle, args: { sort: "taken" } } satisfies Meta<
  typeof DraftSortToggle
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Drafts sorted by when they were taken. */
export const Taken: Story = {};

/** Drafts sorted by when they were saved. */
export const Saved: Story = { args: { sort: "saved" } };
