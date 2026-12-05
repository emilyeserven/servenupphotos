import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { EquipmentList } from "#components/equipment-list";
import { photos } from "#utils/all-photos";

const meta = {
  component: EquipmentList,
  args: {
    equipment: "lens",
    photos,
    filters: {},
    source: { photos, shared: {}, camera: {} },
    onChange: fn(),
    onPoint: fn(),
    header: (controls) => (
      <div className="flex items-center justify-between font-medium">Lenses {controls}</div>
    ),
  },
} satisfies Meta<typeof EquipmentList>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Every lens, grouped, with how many photos each would show. */
export const Default: Story = {};
