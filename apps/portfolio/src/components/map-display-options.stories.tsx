import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { MapDisplayOptions } from "#components/map-display-options";
import { DEFAULT_MAP_DISPLAY } from "#utils/map-display";

const meta = {
  component: MapDisplayOptions,
  args: { display: DEFAULT_MAP_DISPLAY, onChange: fn() },
} satisfies Meta<typeof MapDisplayOptions>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Map's display options. */
export const Default: Story = {};
