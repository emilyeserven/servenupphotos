import type { Meta, StoryObj } from "@storybook/react-vite";
import { StationSourcePicker } from "#components/trips/station-source-picker";

const meta = { component: StationSourcePicker, args: { title: "Stations from" } } satisfies Meta<
  typeof StationSourcePicker
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Where stations are looked up. */
export const Default: Story = {};
