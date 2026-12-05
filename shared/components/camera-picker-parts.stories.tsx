import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { CameraPickerAside, CameraPickerPart } from "#components/camera-picker-parts";
import { photos } from "#utils/all-photos";

const props = { photos, filters: {}, source: { photos, shared: {}, camera: {} }, onChange: fn() };

const meta = {
  component: CameraPickerPart,
  args: {
    ...props,
    section: "camera",
    graphics: true,
    onGraphics: fn(),
    onPoint: fn(),
    onDrag: fn(),
  },
} satisfies Meta<typeof CameraPickerPart>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Cameras list. */
export const Cameras: Story = {};

/** The ISO range with its quick picks. */
export const Iso: Story = { args: { section: "iso" } };

/** The info pane beside the picker, for the lens section. */
export const Aside: Story = {
  render: () => <CameraPickerAside {...props} section="lens" />,
};
