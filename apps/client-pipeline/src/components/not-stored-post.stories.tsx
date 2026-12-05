import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import {
  MarkNotStoredButton,
  NotStoredDay,
  NotStoredDialog,
  NotStoredFace,
} from "#components/not-stored-post";

const post = { id: "not-stored-1", day: "2026-11-20", note: "A carousel of the market." };

const meta = { component: NotStoredFace, args: { note: post.note } } satisfies Meta<
  typeof NotStoredFace
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A post whose photo isn't stored here. */
export const Face: Story = {};

/** The day on the calendar with such a post. */
export const Day: Story = {
  render: () => <NotStoredDay post={post} label="Nov 20" onOpen={fn()} />,
};

/** The button that marks a day's post as not stored. */
export const MarkButton: Story = {
  render: () => <MarkNotStoredButton day="2026-11-20" onDone={fn()} />,
};

/** The dialog about such a post. */
export const Dialog: Story = { render: () => <NotStoredDialog post={post} onClose={fn()} /> };
