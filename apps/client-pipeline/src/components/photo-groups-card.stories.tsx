import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { GroupCombobox, PhotoGroupsCard, Warning } from "#components/photo-groups-card";
import { storyAlbum, storyTags } from "#utils/story-data";

const meta = {
  component: PhotoGroupsCard,
  args: {
    value: {
      albums: [storyAlbum.id],
      tags: storyTags.slice(0, 3).map((tag) => tag.id),
      genres: ["street"],
    },
    onChange: fn(),
    description: "The photo's albums, tags and genres.",
    disabled: false,
  },
} satisfies Meta<typeof PhotoGroupsCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo in one album with three tags. */
export const Default: Story = {};

/** A photo in no groups yet. */
export const Empty: Story = { args: { value: { albums: [], tags: [], genres: [] } } };

/** The tag picker on its own. */
export const Combobox: Story = {
  render: () => (
    <GroupCombobox id="story-tags" kind="tags" value={[storyTags[0]!.id]} onChange={fn()} />
  ),
};

/** A warning under a field. */
export const WarningNote: Story = {
  render: () => <Warning>This album is hidden on the portfolio.</Warning>,
};
