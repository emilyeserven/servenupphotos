import type { Meta, StoryObj } from "@storybook/react-vite";
import { PagesTab } from "#routes/books/$id/-components/PagesTab";
import { StoryBook } from "#routes/books/$id/-utils/story-book";

/** The sample book's Photo Pages tab, its photo drawer closed. */
function Pages() {
  return <StoryBook>{(b) => <PagesTab {...b} drawer={undefined} />}</StoryBook>;
}

const meta = { component: Pages } satisfies Meta<typeof Pages>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Every page made for the book. */
export const Default: Story = {};
