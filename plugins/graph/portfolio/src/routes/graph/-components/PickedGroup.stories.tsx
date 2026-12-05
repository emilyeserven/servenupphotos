import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import {
  GridCount,
  PickedGroupSection,
  PickedThumbnails,
} from "#routes/graph/-components/PickedGroup";
import { storyGraphPhotos } from "@servenup/graph-shared/src/utils/story-graph";

const photos = storyGraphPhotos.filter((photo) => photo.image).slice(0, 8);

const meta = {
  component: PickedGroupSection,
  args: {
    group: { key: "autumn", label: "Autumn", color: "#e07a5f", photos },
    search: { season: "Autumn" },
    open: true,
    onToggle: fn(),
    onOpen: fn(),
  },
  parameters: { route: { path: "/graph/" } },
} satisfies Meta<typeof PickedGroupSection>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One season's picked photos, open. */
export const Open: Story = {};

/** Closed to its name and count. */
export const Closed: Story = { args: { open: false } };

/** The photos' thumbnails on their own. */
export const Thumbnails: Story = {
  render: () => <PickedThumbnails photos={photos} onOpen={fn()} />,
};

/** The link to the photos on the Grid. */
export const Count: Story = {
  render: () => <GridCount search={{ season: "Autumn" }} count={photos.length} label="Autumn" />,
};
