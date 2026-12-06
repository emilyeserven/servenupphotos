import type { Meta, StoryObj } from "@storybook/react-vite";
import { TripLinesOptions } from "#components/TripLinesOptions";
import { DEFAULT_MAP_DISPLAY } from "@servenup/portfolio/src/utils/map-display";

const meta = {
  component: TripLinesOptions,
  args: { display: DEFAULT_MAP_DISPLAY, onDisplayChange: () => {} },
} satisfies Meta<typeof TripLinesOptions>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Trip lines shown, so Direction of travel is offered too. */
export const Default: Story = {};
