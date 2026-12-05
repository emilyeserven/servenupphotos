import type { Meta, StoryObj } from "@storybook/react-vite";
import { LayoutsTab } from "#routes/books/$id/-components/LayoutsTab";
import { StoryBook } from "#routes/books/$id/-utils/story-book";

/** The sample book's Layouts tab. */
function Layouts() {
  return <StoryBook>{(b) => <LayoutsTab {...b} />}</StoryBook>;
}

const meta = { component: Layouts } satisfies Meta<typeof Layouts>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The layouts, with the chosen one's settings and preview. */
export const Default: Story = {};
