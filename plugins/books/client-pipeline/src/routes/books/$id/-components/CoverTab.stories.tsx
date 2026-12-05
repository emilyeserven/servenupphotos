import type { Meta, StoryObj } from "@storybook/react-vite";
import { CoverTab } from "#routes/books/$id/-components/CoverTab";
import { StoryBook } from "#routes/books/$id/-utils/story-book";

/** The sample book's Cover tab. */
function Cover() {
  return <StoryBook>{(b) => <CoverTab {...b} />}</StoryBook>;
}

const meta = { component: Cover } satisfies Meta<typeof Cover>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The cover's words and colors, with the whole cover. */
export const Default: Story = {};
