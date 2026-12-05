import type { Meta, StoryObj } from "@storybook/react-vite";
import { EquipmentInfoPane } from "#components/equipment-info-pane";
import { photos } from "#utils/all-photos";
import { equipmentOptions } from "#utils/filter-options";

const meta = {
  component: EquipmentInfoPane,
  args: { equipment: "camera", photos, option: equipmentOptions("camera", photos, photos)[0] },
} satisfies Meta<typeof EquipmentInfoPane>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The info pane for the first camera. */
export const Camera: Story = {};

/** The info pane with nothing pointed at or chosen. */
export const Nothing: Story = { args: { option: undefined } };
