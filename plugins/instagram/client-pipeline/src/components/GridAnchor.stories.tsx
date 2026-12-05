import type { Meta, StoryObj } from "@storybook/react-vite";
import { AnchorOutline, GridAnchorControls, useGridAnchors } from "#components/GridAnchor";
import { type CalendarPhoto, withDays } from "#utils/instagram-files";
import { PhotoFiles } from "@servenup/client-pipeline/src/components/photo-files";

/** The anchor controls for one Instagram photo, given every photo in the calendar. */
function AnchorControls({ photos }: { photos: CalendarPhoto[] }) {
  const anchors = useGridAnchors(photos, new Map());
  return photos[0] ? <GridAnchorControls photo={photos[0]} anchors={anchors} /> : null;
}

/** The anchor controls for the first photo file, once every photo file is read. */
function FirstPhotoAnchors() {
  return (
    <PhotoFiles>
      {(files) => <AnchorControls photos={withDays(files.photos, new Map())} />}
    </PhotoFiles>
  );
}

const meta = { component: FirstPhotoAnchors } satisfies Meta<typeof FirstPhotoAnchors>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The controls that make a photo a grid anchor. */
export const Default: Story = {};

/** The outline around an anchor row's photos. */
export const Outline: Story = {
  render: () => (
    <div className="relative size-24 bg-muted">
      <AnchorOutline place={{ group: 0, isAnchor: true, isRowEnd: false, name: "Kyoto" }} />
    </div>
  ),
};
