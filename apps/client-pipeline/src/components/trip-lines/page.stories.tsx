import type { Meta, StoryObj } from "@storybook/react-vite";
import { TripLinesPage } from "#components/trip-lines/page";

const meta = {
  component: TripLinesPage,
  parameters: { route: { path: "/trip-lines/" } },
} satisfies Meta<typeof TripLinesPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Trip Lines page. */
export const Default: Story = {};
