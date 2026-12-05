import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlbumVisibilityCard, HiddenMark } from "#components/album-visibility-card";
import { storyAlbum, storyAlbums as albums } from "#utils/story-data";

const meta = { component: AlbumVisibilityCard, args: { album: storyAlbum, albums } } satisfies Meta<
  typeof AlbumVisibilityCard
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The card that hides an album from the portfolio. */
export const Default: Story = {};

/** The mark beside a hidden album's name. */
export const Mark: Story = { render: () => <HiddenMark album={{ ...storyAlbum, hidden: true }} /> };
