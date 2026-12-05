import type { Meta, StoryObj } from "@storybook/react-vite";
import { writeSetting } from "#components/camera-ranges";
import { SettingIllustration } from "#components/setting-graphics";

const meta = {
  component: SettingIllustration,
  args: { setting: "aperture", low: "1.4", high: "8", write: writeSetting("aperture") },
} satisfies Meta<typeof SettingIllustration>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The aperture's ends drawn as lens openings. */
export const Aperture: Story = {};

/** The shutter speed's ends. */
export const Exposure: Story = {
  args: { setting: "exposure", low: "1/1000", high: "1/30", write: writeSetting("exposure") },
};

/** The ISO's ends. */
export const Iso: Story = {
  args: { setting: "iso", low: "100", high: "3200", write: writeSetting("iso") },
};

/** The focal length's ends. */
export const FocalLength: Story = {
  args: { setting: "focalLength", low: "16", high: "200", write: writeSetting("focalLength") },
};
