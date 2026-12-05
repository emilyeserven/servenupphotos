import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { StationSearch } from "#components/trips/station-search";

const meta = {
  component: StationSearch,
  args: { title: "Find a station", mode: "train", near: [126.9699, 37.5539], onPick: fn() },
} satisfies Meta<typeof StationSearch>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Searching for a station near Seoul. */
export const Default: Story = {};
