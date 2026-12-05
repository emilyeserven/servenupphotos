import type { Meta, StoryObj } from "@storybook/react-vite";
import { SmartAlbumCard, SmartMark } from "#components/smart-album/smart-album-card";
import { storyAlbum } from "#utils/story-data";

const meta = {
  component: SmartAlbumCard,
  args: { album: { ...storyAlbum, rules: { from: "2026-09-22", to: "2026-10-02" } } },
} satisfies Meta<typeof SmartAlbumCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A Smart Album's rules card. */
export const Default: Story = {};

/** An album with no rules yet. */
export const Manual: Story = { args: { album: storyAlbum } };

/** The mark on a Smart Album. */
export const Mark: Story = { render: (args) => <SmartMark album={args.album} /> };
