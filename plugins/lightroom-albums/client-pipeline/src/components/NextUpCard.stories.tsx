import type { Meta, StoryObj } from "@storybook/react-vite";
import { NextUpCard, TopList } from "#components/NextUpCard";
import { seedLightroomAlbums, storyLightroomAlbums } from "#utils/story-lightroom";

const meta = { component: NextUpCard, beforeEach: seedLightroomAlbums } satisfies Meta<
  typeof NextUpCard
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Lightroom Albums page's Next up panel. */
export const Default: Story = {};

/** One list of the panel, with each album's stage. */
export const List: Story = {
  render: () => (
    <TopList title="Overall" albums={storyLightroomAlbums.slice(0, 4)} showStage offline={false} />
  ),
};
