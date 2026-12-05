import type { Meta, StoryObj } from "@storybook/react-vite";
import { GroupDetailPage } from "#components/group-detail";
import { storyAlbum } from "#utils/story-data";

const meta = {
  component: GroupDetailPage,
  args: { kind: "albums", id: storyAlbum.id },
} satisfies Meta<typeof GroupDetailPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** An album's page. */
export const Album: Story = {};

/** A tag's page. */
export const Tag: Story = { args: { kind: "tags", id: "canal" } };
