import type { Meta, StoryObj } from "@storybook/react-vite";
import { MapPhotoSources } from "#components/MapPhotoSources";
import { useMapPhotos } from "@servenup/portfolio/src/utils/map-photos";
import { StoryMap } from "@servenup/shared/components/story-map";

/** Every photo's map source, the way the Map adds them, with nothing filtered. */
function AllPhotoSources({ radius }: { radius: number }) {
  return <MapPhotoSources mapPhotos={useMapPhotos({})} radius={radius} />;
}

const meta = {
  component: AllPhotoSources,
  args: { radius: 40 },
  decorators: [
    (Story) => (
      <StoryMap zoom={4}>
        <Story />
      </StoryMap>
    ),
  ],
} satisfies Meta<typeof AllPhotoSources>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The photos' sources on the map, which the markers are drawn from. */
export const Default: Story = {};
