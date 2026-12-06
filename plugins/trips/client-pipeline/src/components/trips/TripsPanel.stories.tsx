import type { Meta, StoryObj } from "@storybook/react-vite";
import { TripsPanel } from "#components/trips/TripsPanel";
import { StoryCombinedData } from "@servenup/client-pipeline/src/utils/story-combined";

/** Every Trip, once the combined lists are read. */
function Panel() {
  return <StoryCombinedData>{(data) => <TripsPanel data={data} />}</StoryCombinedData>;
}

const meta = { component: Panel, parameters: { route: { path: "/trips/" } } } satisfies Meta<
  typeof Panel
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Trips tab. */
export const Default: Story = {};
