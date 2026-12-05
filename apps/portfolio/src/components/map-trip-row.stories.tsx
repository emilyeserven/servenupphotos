import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { TripRow } from "#components/map-trip-row";

const meta = {
  component: TripRow,
  args: {
    trip: {
      id: "kyoto",
      name: "Kyoto",
      start: "2024-04-10",
      end: "2024-04-12",
      days: ["2024-04-10", "2024-04-11", "2024-04-12"],
    },
    hidden: [],
    onToggle: fn(),
  },
} satisfies Meta<typeof TripRow>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A Trip with its days, every one shown. */
export const Default: Story = {};

/** The Trip hidden. */
export const Hidden: Story = { args: { hidden: ["kyoto"] } };
