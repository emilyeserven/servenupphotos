import type { Meta, StoryObj } from "@storybook/react-vite";
import { Aperture, Camera, Clock } from "lucide-react";
import { fn } from "storybook/test";
import {
  FilterPickerButton,
  PickerClear,
  PickerPart,
  SectionPicker,
} from "#components/section-picker";

const meta = {
  component: SectionPicker<string>,
  args: {
    label: "Camera",
    sections: [
      { key: "camera", label: "Camera", text: "X-T5", set: true, Icon: Camera },
      { key: "aperture", label: "Aperture", text: "Any", Icon: Aperture },
      { key: "exposure", label: "Shutter speed", text: "Any", Icon: Clock },
    ],
    chosen: "camera",
    onChoose: fn(),
    width: "36rem",
    children: <PickerPart intro="Pick a camera.">Camera choices go here.</PickerPart>,
    footer: <PickerClear text="Clear camera" label="Camera" onClear={fn()} />,
  },
} satisfies Meta<typeof SectionPicker<string>>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The picker's sections down the left, the chosen one's choices on the right. */
export const Default: Story = {};

/** The filter button that opens a picker, with one filter set. */
export const Button: Story = {
  render: () => (
    <FilterPickerButton Icon={Camera} label="Camera" count={1} onClear={fn()}>
      <p className="p-4 text-sm">The picker opens here.</p>
    </FilterPickerButton>
  ),
};

/** A part with its (i) info open. */
export const PartWithInfo: Story = {
  render: () => (
    <PickerPart intro="How vivid the photo's colors are." info={{ open: true, onToggle: fn() }}>
      <p className="text-sm">The slider goes here.</p>
    </PickerPart>
  ),
};
