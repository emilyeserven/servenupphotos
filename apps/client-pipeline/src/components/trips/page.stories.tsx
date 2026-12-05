import type { Meta, StoryObj } from "@storybook/react-vite";
import { TripPage } from "#components/trips/page";

const meta = {
  component: TripPage,
  args: { id: "korea-2026-09-12" },
  parameters: {
    route: { path: "/trip-lines/trips/$id", url: "/trip-lines/trips/korea-2026-09-12" },
  },
} satisfies Meta<typeof TripPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A Trip's page. */
export const Default: Story = {};
