import type { Meta, StoryObj } from "@storybook/react-vite";
import { TextBody } from "#routes/books/$id/-components/TextBody";
import { NO_ACTIONS } from "#routes/books/$id/-utils/page-actions";
import { PageSheet } from "@servenup/books-shared/src/components/PageSheet";
import { storyParts, storyTextPage } from "@servenup/books-shared/src/utils/story-book";

const meta = {
  component: TextBody,
  args: { parts: storyParts, page: storyTextPage, actions: NO_ACTIONS },
  decorators: [
    (Story) => (
      <div className="w-[32rem]">
        <PageSheet aspect={13 / 11}>
          <Story />
        </PageSheet>
      </div>
    ),
  ],
} satisfies Meta<typeof TextBody>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A text page, its text typed over the page. */
export const Default: Story = {};
