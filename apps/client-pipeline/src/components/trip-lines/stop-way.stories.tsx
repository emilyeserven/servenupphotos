import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { StopWayIcon, StopWaySelect } from "#components/trip-lines/stop-way";

const visit = {
  name: "% Arabica",
  kind: "cafe" as const,
  latitude: 35.0012,
  longitude: 135.7788,
  mode: "bus" as const,
};

const meta = { component: StopWaySelect, args: { visit, onChange: fn() } } satisfies Meta<
  typeof StopWaySelect
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** How a stop was reached. */
export const Default: Story = {};

/** Its icon. */
export const Icon: Story = { render: () => <StopWayIcon visit={visit} /> };
