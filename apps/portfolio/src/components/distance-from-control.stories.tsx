import type { Meta, StoryObj } from "@storybook/react-vite";
import { DistanceFromControl } from "#components/distance-from-control";

const meta = { component: DistanceFromControl } satisfies Meta<typeof DistanceFromControl>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Distance from your location, before it's found. */
export const Default: Story = {};

/** Distance from a place picked in the Grid. */
export const FromPlace: Story = { args: { near: "city:Kyoto" } };
