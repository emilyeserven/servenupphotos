import type { Meta, StoryObj } from "@storybook/react-vite";
import { MapDownloads } from "#components/trip-lines/map-downloads";

const meta = { component: MapDownloads, args: { active: true } } satisfies Meta<
  typeof MapDownloads
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The transit data downloaded for lookups. */
export const Default: Story = {};

/** A download that failed. */
export const Failed: Story = { args: { failure: new Error("Overpass said no.") } };
