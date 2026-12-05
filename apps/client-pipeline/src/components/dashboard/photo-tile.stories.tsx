import type { Meta, StoryObj } from "@storybook/react-vite";
import { DashboardPhotoTile } from "#components/dashboard/photo-tile";
import { useCompareGroups } from "#hooks/use-compare-groups";

/** The first photo's Dashboard tile. */
function Tile() {
  const photo = useCompareGroups().photos[0];
  return photo ? <DashboardPhotoTile photo={photo} caption="Taken 3 days ago" /> : null;
}

const meta = { component: Tile } satisfies Meta<typeof Tile>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo on the Dashboard. */
export const Default: Story = {};
