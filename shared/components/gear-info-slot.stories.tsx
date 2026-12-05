import type { Meta, StoryObj } from "@storybook/react-vite";
import { GearInfoSlot, GearInfoSlotProvider } from "#components/gear-info-slot";

const meta = {
  component: GearInfoSlotProvider,
  args: {
    render: ({ place, kind, name }) => (
      <p className="rounded border border-dashed p-2 text-sm">
        The {kind} {place} slot for {name}
      </p>
    ),
    children: (
      <div className="flex flex-col gap-2">
        <GearInfoSlot place="picture" kind="camera" name="X-T5" />
        <GearInfoSlot place="description" kind="camera" name="X-T5" />
      </div>
    ),
  },
} satisfies Meta<typeof GearInfoSlotProvider>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Both places in the Gear & settings info pane, drawn by the host's slots. */
export const Default: Story = {};
