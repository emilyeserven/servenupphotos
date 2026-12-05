import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { cameraRanges } from "#components/camera-ranges";
import { RangePresetList } from "#components/range-presets";
import { photos } from "#utils/all-photos";

const presets = cameraRanges(photos).presets.aperture;

const meta = {
  component: RangePresetList,
  args: { label: "Aperture", presets, range: undefined, onChange: fn(), onPoint: fn() },
} satisfies Meta<typeof RangePresetList>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The aperture's quick picks with none chosen. */
export const Default: Story = {};

/** The first quick pick chosen. */
export const Chosen: Story = { args: { range: presets[0]?.range } };
