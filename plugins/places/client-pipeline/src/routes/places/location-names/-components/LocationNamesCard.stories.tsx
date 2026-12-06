import type { Meta, StoryObj } from "@storybook/react-vite";
import { LocationNamesCard } from "#routes/places/location-names/-components/LocationNamesCard";

const meta = { component: LocationNamesCard } satisfies Meta<typeof LocationNamesCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Filling in the photos' place names. */
export const Default: Story = {};
