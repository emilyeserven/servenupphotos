import type { Meta, StoryObj } from "@storybook/react-vite";
import { PageLayout } from "#components/PageLayout";
import { PageSheet } from "#components/PageSheet";
import { pageSides } from "#utils/photo-book-order";
import { storyBook, storyCustomPage, storyParts } from "#utils/story-book";

const meta = {
  component: PageLayout,
  args: {
    page: storyCustomPage,
    parts: storyParts,
    layouts: storyBook.layouts ?? [],
    sides: pageSides(storyBook),
    textBody: () => null,
  },
  decorators: [
    (Story) => (
      <div className="w-[32rem]">
        <PageSheet aspect={13 / 11}>
          <Story />
        </PageSheet>
      </div>
    ),
  ],
} satisfies Meta<typeof PageLayout>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A page of the book in its layout. */
export const Default: Story = {};

/** A page in the built-in Full layout, one photo filling the page. */
export const Full: Story = { args: { page: { ...storyCustomPage, layout: "full" } } };
