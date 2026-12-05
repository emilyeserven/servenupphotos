import type { Meta, StoryObj } from "@storybook/react-vite";
import { CropLimitFields, CropLimitLines } from "#routes/gear-photos/-components/CropLimits";

const meta = { component: CropLimitFields } satisfies Meta<typeof CropLimitFields>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The fields for how far in each side's limit line is. */
export const Fields: Story = {};

/** The limit lines in a frame the size of a sized picture, with the fields to move them. */
export const Lines: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <CropLimitFields />
      <div className="bg-muted relative h-[200px] w-[267px]">
        <CropLimitLines />
      </div>
    </div>
  ),
};
