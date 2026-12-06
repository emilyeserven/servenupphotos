import type { Meta, StoryObj } from "@storybook/react-vite";
import { TripPage } from "#components/trips/TripPage";

const meta = {
  component: TripPage,
  args: { id: "korea-2026-09-12" },
  parameters: {
    route: { path: "/trips/trip/$id", url: "/trips/trip/korea-2026-09-12" },
  },
} satisfies Meta<typeof TripPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A Trip's page. */
export const Default: Story = {};
