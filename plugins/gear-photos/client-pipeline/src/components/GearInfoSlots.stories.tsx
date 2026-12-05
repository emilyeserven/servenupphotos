import type { Meta, StoryObj } from "@storybook/react-vite";
import { GearInfoDescriptionSlot, GearInfoPictureSlot } from "#components/GearInfoSlots";

const meta = {
  component: GearInfoPictureSlot,
  args: { kind: "camera", name: "Canon EOS 80D" },
} satisfies Meta<typeof GearInfoPictureSlot>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A camera's picture from its gear file, in the Gallery's Gear & settings info pane. */
export const Picture: Story = {};

/** A lens with no gear file, drawn instead. */
export const Drawing: Story = { args: { kind: "lens", name: "XF35mmF1.4 R" } };

/** The few words about a camera under its name, when its file has them. */
export const Description: Story = { render: (args) => <GearInfoDescriptionSlot {...args} /> };
