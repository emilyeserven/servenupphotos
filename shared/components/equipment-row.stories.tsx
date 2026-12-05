import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { EquipmentRow } from "#components/equipment-row";
import { photos } from "#utils/all-photos";
import { equipmentOptions } from "#utils/filter-options";

const options = equipmentOptions("camera", photos, photos);
const camera = options[0]!;
const other = options.at(-1)!;

const meta = {
  component: EquipmentRow,
  args: { option: camera, on: false, onClick: fn(), onPoint: fn() },
} satisfies Meta<typeof EquipmentRow>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A camera that isn't chosen. */
export const Default: Story = {};

/** The chosen camera. */
export const On: Story = { args: { on: true } };

/** A camera another filter hides, saying which. */
export const Blocked: Story = {
  args: { option: { ...other, count: 0 }, blockedBy: ["Place: Kyoto"] },
};
