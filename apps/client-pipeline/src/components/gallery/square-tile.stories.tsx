import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SquareTile } from "#components/gallery/square-tile";
import { storyGalleryFile } from "#utils/story-gallery";

const meta = {
  component: SquareTile,
  args: { file: storyGalleryFile(), name: "DSCF1234.jpg", onOpen: fn() },
  decorators: [
    (Story) => (
      <div className="w-48">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SquareTile>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One photo's tile. */
export const Default: Story = {};

/** While choosing photos. */
export const Selecting: Story = { args: { onSelect: fn() } };
