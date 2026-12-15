import type { Meta, StoryObj } from "@storybook/react-vite";
import { renderGearInfoSlot } from "#components/gear-info-slots";

/** Both of the pipeline's Gear & settings info slots for a lens. */
function GearInfoSlots({ name }: { name: string }) {
  return (
    <div className="flex flex-col gap-2">
      {renderGearInfoSlot({ place: "picture", kind: "lens", name })}
      {renderGearInfoSlot({ place: "description", kind: "lens", name })}
    </div>
  );
}

const meta = { component: GearInfoSlots, args: { name: "XF23mmF1.4 R" } } satisfies Meta<
  typeof GearInfoSlots
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The picture and description slots, filled by plugins such as Gear Pictures. */
export const Default: Story = {};
