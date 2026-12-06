import type { Meta, StoryObj } from "@storybook/react-vite";
import { TripDayPage } from "#components/trip-lines/TripDayPage";

const meta = {
  component: TripDayPage,
  parameters: { route: { path: "/trips/$day/$part", url: "/trips/2026-09-22/route" } },
} satisfies Meta<typeof TripDayPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One day's trip line page. */
export const Default: Story = {};
