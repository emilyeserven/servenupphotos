import type { Meta, StoryObj } from "@storybook/react-vite";
import { InFlightSortToggle } from "#components/in-flight-sort";

const meta = { component: InFlightSortToggle, args: { sort: "taken" } } satisfies Meta<
  typeof InFlightSortToggle
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Sorted by when the photos were taken. */
export const Default: Story = {};

/** Sorted by title. */
export const Title: Story = { args: { sort: "title" } };
