import type { Meta, StoryObj } from "@storybook/react-vite";
import { TripDayPage } from "#components/trip-lines/day-page";

const meta = {
  component: TripDayPage,
  parameters: { route: { path: "/trip-lines/$day/$part", url: "/trip-lines/2026-09-22/route" } },
} satisfies Meta<typeof TripDayPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One day's trip line page. */
export const Default: Story = {};
