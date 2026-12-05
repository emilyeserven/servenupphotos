import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PageEditTargets } from "#routes/books/$id/-components/PageEditTargets";
import { storyBook } from "@servenup/books-shared/src/utils/story-book";

const meta = {
  component: PageEditTargets,
  args: { pages: storyBook.pages.slice(0, 2), open: null, onEdit: fn() },
  decorators: [
    (Story) => (
      <div className="relative h-64 w-[32rem] bg-neutral-800">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PageEditTargets>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The buttons that open each page shown in the editor. */
export const Default: Story = {};

/** The left page open. */
export const Open: Story = { args: { open: storyBook.pages[0]!.id } };
