import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { WheelZoomControls } from "#components/wheel-zoom-controls";
import { WHOLE_WHEEL } from "#utils/use-wheel-zoom";

const meta = {
  component: WheelZoomControls,
  args: { view: { ...WHOLE_WHEEL, zoom: 2 }, onChange: fn(), wholeLabel: "Show the whole wheel" },
} satisfies Meta<typeof WheelZoomControls>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The zoom buttons while zoomed in. */
export const Default: Story = {};

/** The buttons with the whole wheel shown. */
export const Whole: Story = { args: { view: WHOLE_WHEEL } };
