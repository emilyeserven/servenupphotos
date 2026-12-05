import type { Meta, StoryObj } from "@storybook/react-vite";
import { CropZoom } from "#routes/gear-photos/-components/CropZoom";
import { StoryBulkCrop } from "#utils/StoryGearData";

/** The zoom slider for the camera pictures. */
function Zoom() {
  return <StoryBulkCrop>{(bulk) => <CropZoom bulk={bulk} />}</StoryBulkCrop>;
}

const meta = { component: Zoom } satisfies Meta<typeof Zoom>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The slider, off until a picture is being edited. */
export const Default: Story = {};
