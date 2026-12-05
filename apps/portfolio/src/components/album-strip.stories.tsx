import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { AlbumStrip, StripPhoto } from "#components/album-strip";
import { albums } from "@servenup/shared/utils/groups";
import { storyPhoto, storyPhotos } from "@servenup/shared/utils/story-photos";

const meta = {
  component: AlbumStrip,
  args: { album: albums[0]!, photos: storyPhotos.slice(0, 12), onOpen: fn() },
} satisfies Meta<typeof AlbumStrip>;

export default meta;

type Story = StoryObj<typeof meta>;

/** An album's name with a strip of its photos. */
export const Default: Story = {};

/** A sub-album, named under its parent. */
export const SubAlbum: Story = { args: { parent: albums[1] } };

/** One photo of the strip. */
export const Photo: Story = { render: () => <StripPhoto photo={storyPhoto} onOpen={fn()} /> };
