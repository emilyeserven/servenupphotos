import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ClusterCloseButton, ClusterGrid, ClusterSheet } from "#components/MapCluster";
import { placedPhotos } from "@servenup/portfolio/src/utils/map-photos";

const cluster = {
  longitude: 135.77,
  latitude: 35.01,
  photos: placedPhotos.slice(0, 9),
  title: "Kyoto",
};

const meta = { component: ClusterGrid, args: { cluster, onOpen: fn() } } satisfies Meta<
  typeof ClusterGrid
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A map group's photos in a grid. */
export const Default: Story = {};

/** The group's photos in the sheet a phone opens. */
export const Sheet: Story = {
  render: () => <ClusterSheet cluster={cluster} onOpen={fn()} onClose={fn()} />,
};

/** The sheet's close button. */
export const CloseButton: Story = { render: () => <ClusterCloseButton onClose={fn()} /> };
