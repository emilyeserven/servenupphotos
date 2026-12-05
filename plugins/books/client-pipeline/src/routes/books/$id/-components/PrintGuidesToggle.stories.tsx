import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  PageGuidesOverlay,
  PrintGuidesToggle,
  PrintPreviewToggle,
} from "#routes/books/$id/-components/PrintGuidesToggle";
import { pageGuides } from "#routes/books/$id/-utils/photo-book-guides";
import { PageSheet } from "@servenup/books-shared/src/components/PageSheet";
import { storyBook } from "@servenup/books-shared/src/utils/story-book";

const meta = { component: PrintGuidesToggle } satisfies Meta<typeof PrintGuidesToggle>;

export default meta;

type Story = StoryObj<typeof meta>;

/** **Show bleed and safe boundary**. */
export const Guides: Story = {};

/** **Preview** between the screen and print. */
export const Preview: Story = { render: () => <PrintPreviewToggle /> };

/** Blurb's bleed and safe boundary over a right page. */
export const Overlay: Story = {
  render: () => (
    <div className="w-[32rem]">
      <PageSheet aspect={13 / 11}>
        <PageGuidesOverlay guides={pageGuides(storyBook)} side="right" />
      </PageSheet>
    </div>
  ),
};
