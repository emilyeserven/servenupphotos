import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { MapDisplayOptions } from "#components/MapDisplayOptions";
import { DEFAULT_MAP_DISPLAY } from "@servenup/portfolio/src/utils/map-display";

const meta = {
  component: MapDisplayOptions,
  args: { display: DEFAULT_MAP_DISPLAY, onChange: fn() },
} satisfies Meta<typeof MapDisplayOptions>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Map's display options. */
export const Default: Story = {};
