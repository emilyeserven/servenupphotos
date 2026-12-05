import type { Meta, StoryObj } from "@storybook/react-vite";
import { GearCropCard } from "#routes/gear-photos/-components/GearCropCard";
import { StoryGearData } from "#utils/StoryGearData";

/** The sizing card for the camera pictures. */
function Card() {
  return (
    <StoryGearData>{({ files }) => <GearCropCard kind="camera" files={files} />}</StoryGearData>
  );
}

const meta = { component: Card } satisfies Meta<typeof Card>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Every camera picture stacked in the crop frame. */
export const Default: Story = {};

/** No pictures to size yet. */
export const Empty: Story = { render: () => <GearCropCard kind="lens" files={[]} /> };
