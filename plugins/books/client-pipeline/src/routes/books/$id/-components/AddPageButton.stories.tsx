import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { AddPageButton } from "#routes/books/$id/-components/AddPageButton";
import { StoryBook } from "#routes/books/$id/-utils/story-book";

/** Add page, with the sample book's layouts to pick from. */
function Add() {
  return <StoryBook>{(b) => <AddPageButton layouts={b.layouts} onAdd={fn()} />}</StoryBook>;
}

const meta = { component: Add } satisfies Meta<typeof Add>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that opens the layouts to add a page in. */
export const Default: Story = {};
