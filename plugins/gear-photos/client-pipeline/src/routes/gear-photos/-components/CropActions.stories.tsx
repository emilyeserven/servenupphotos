import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { CropActions, SaveCrops } from "#routes/gear-photos/-components/CropActions";
import { StoryBulkCrop } from "#utils/StoryGearData";

/** The actions for the camera pictures, none chosen. */
function Actions({ overlay }: { overlay: number }) {
  return (
    <StoryBulkCrop>
      {(bulk) => <CropActions bulk={bulk} overlay={overlay} onOverlay={fn()} />}
    </StoryBulkCrop>
  );
}

const meta = { component: Actions, args: { overlay: 0.2 } } satisfies Meta<typeof Actions>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The crop actions, off until a picture is chosen. */
export const Default: Story = {};

/** The button that saves the changed crops, with none changed. */
export const Save: Story = {
  render: () => <StoryBulkCrop>{(bulk) => <SaveCrops bulk={bulk} />}</StoryBulkCrop>,
};
