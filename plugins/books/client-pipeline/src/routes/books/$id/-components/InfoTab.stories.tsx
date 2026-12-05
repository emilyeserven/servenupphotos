import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { InfoTab } from "#routes/books/$id/-components/InfoTab";
import { StoryBook } from "#routes/books/$id/-utils/story-book";

/** The sample book's Info tab. */
function Info() {
  return <StoryBook>{(b) => <InfoTab {...b} onRemoved={fn()} />}</StoryBook>;
}

const meta = { component: Info } satisfies Meta<typeof Info>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Every setting of the book. */
export const Default: Story = {};
