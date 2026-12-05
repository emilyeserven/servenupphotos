import type { Meta, StoryObj } from "@storybook/react-vite";
import { GroupPhotosCard } from "#components/group-detail/photos-card";
import { storyAlbum, storyAlbums, storyTag } from "#utils/story-data";

const meta = {
  component: GroupPhotosCard,
  args: { kind: "albums", group: storyAlbum, albums: storyAlbums },
} satisfies Meta<typeof GroupPhotosCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** An album's photos. */
export const Album: Story = {};

/** A tag's photos. */
export const Tag: Story = { args: { kind: "tags", group: storyTag } };
