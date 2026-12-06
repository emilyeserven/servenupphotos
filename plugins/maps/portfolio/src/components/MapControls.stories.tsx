import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { MapControls } from "#components/MapControls";
import { DEFAULT_MAP_DISPLAY } from "@servenup/portfolio/src/utils/map-display";
import { boundsOf, placedPhotos } from "@servenup/portfolio/src/utils/map-photos";

const meta = {
  component: MapControls,
  args: {
    search: {},
    drawn: placedPhotos,
    view: boundsOf(placedPhotos),
    display: DEFAULT_MAP_DISPLAY,
    onDisplayChange: fn(),
    onReset: fn(),
    onGoTo: fn(),
    browsable: placedPhotos.slice(0, 30),
    onBrowse: fn(),
  },
} satisfies Meta<typeof MapControls>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Map's controls: Places, display options, filters and the legend. */
export const Default: Story = {};
