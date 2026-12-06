import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { MapMarkerView } from "#components/MapMarkerView";
import { DEFAULT_MAP_DISPLAY } from "@servenup/portfolio/src/utils/map-display";
import { placedPhotos } from "@servenup/portfolio/src/utils/map-photos";
import { StoryMap } from "@servenup/shared/components/story-map";

const photo = placedPhotos.find((p) => p.image) ?? placedPhotos[0]!;

const meta = {
  component: MapMarkerView,
  args: {
    marker: { kind: "photo", key: "photo", photo },
    display: DEFAULT_MAP_DISPLAY,
    onOpenPhoto: fn(),
    onOpenCluster: fn(),
    onOpenGroup: fn(),
  },
  decorators: [
    (Story) => (
      <StoryMap center={[photo.longitude, photo.latitude]}>
        <Story />
      </StoryMap>
    ),
  ],
} satisfies Meta<typeof MapMarkerView>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One photo's marker. */
export const Photo: Story = {};
