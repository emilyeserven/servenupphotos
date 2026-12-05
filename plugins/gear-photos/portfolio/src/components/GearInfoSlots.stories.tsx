import type { Meta, StoryObj } from "@storybook/react-vite";
import { GearInfoDescriptionSlot, GearInfoPictureSlot } from "#components/GearInfoSlots";
import type { PropsOf } from "@servenup/portfolio/src/utils/slot-props";

/** Both of the plugin's parts of the Grid's Gear & settings info pane, picture over words. */
function GearInfo(props: PropsOf<"gear-info.picture">) {
  return (
    <div className="flex w-64 flex-col gap-2">
      <GearInfoPictureSlot {...props} />
      <GearInfoDescriptionSlot {...props} />
    </div>
  );
}

const meta = {
  component: GearInfo,
  args: { kind: "camera", name: "Canon EOS 80D" },
} satisfies Meta<typeof GearInfo>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A camera with a picture in GEARPHOTOS.json. */
export const Camera: Story = {};

/** A lens with no picture, drawn instead. */
export const Lens: Story = { args: { kind: "lens", name: "XF35mmF1.4 R" } };
