import type { Meta, StoryObj } from "@storybook/react-vite";
import { DraftTile, MoveToUndecided, UndecidedQueue } from "#components/undecided-photos";
import { storyFile } from "#utils/story-data";

const meta = {
  component: UndecidedQueue,
  args: {
    files: [storyFile(0), storyFile(1), storyFile(2)],
    images: { checked: true, byPath: {} },
  },
} satisfies Meta<typeof UndecidedQueue>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Three undecided photos. */
export const Default: Story = {};

/** The button that moves a photo to Undecided. */
export const Move: Story = { render: () => <MoveToUndecided file={storyFile()} /> };

/** One draft's tile. */
export const Tile: Story = {
  render: () => <DraftTile file={storyFile()} imageUrl={storyFile().imageUrl} />,
};
