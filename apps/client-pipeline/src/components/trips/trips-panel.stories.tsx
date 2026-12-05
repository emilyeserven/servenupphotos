import type { Meta, StoryObj } from "@storybook/react-vite";
import { TripsPanel } from "#components/trips/trips-panel";
import { StoryCombinedData } from "#utils/story-combined";

/** Every Trip, once the combined lists are read. */
function Panel() {
  return <StoryCombinedData>{(data) => <TripsPanel data={data} />}</StoryCombinedData>;
}

const meta = { component: Panel, parameters: { route: { path: "/trip-lines/" } } } satisfies Meta<
  typeof Panel
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Trips tab. */
export const Default: Story = {};
