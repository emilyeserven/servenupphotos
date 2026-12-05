import type { Meta, StoryObj } from "@storybook/react-vite";
import { PageSheet } from "#components/PageSheet";
import { PrintedText, TextLayout } from "#components/TextLayout";
import { storyParts, storyTextPage } from "#utils/story-book";

const meta = {
  component: TextLayout,
  args: { parts: storyParts, page: storyTextPage, text: <PrintedText page={storyTextPage} /> },
  decorators: [
    (Story) => (
      <div className="w-[32rem]">
        <PageSheet aspect={13 / 11}>
          <Story />
        </PageSheet>
      </div>
    ),
  ],
} satisfies Meta<typeof TextLayout>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The book's Afterword: its text beside its photos. */
export const Default: Story = {};
