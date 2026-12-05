import type { Meta, StoryObj } from "@storybook/react-vite";
import { BackCoverPage, CoverSheet, FrontCoverPage } from "#components/CoverSheet";
import { blurbOf, coverOf } from "#utils/photo-book-cover";
import { storyBook } from "#utils/story-book";

const cover = coverOf(storyBook);

const meta = {
  component: CoverSheet,
  args: { cover, sizes: blurbOf(storyBook), guides: false },
} satisfies Meta<typeof CoverSheet>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The whole cover, back, spine and front, as Blurb prints it. */
export const Default: Story = {};

/** With Blurb's bleed and safe boundary drawn. */
export const Guides: Story = { args: { guides: true } };

/** The front cover on its own. */
export const Front: Story = {
  render: () => (
    <div className="w-80">
      <FrontCoverPage cover={cover} widthInches={13} />
    </div>
  ),
};

/** The back cover on its own. */
export const Back: Story = {
  render: () => (
    <div className="w-80">
      <BackCoverPage cover={cover} widthInches={13} />
    </div>
  ),
};
