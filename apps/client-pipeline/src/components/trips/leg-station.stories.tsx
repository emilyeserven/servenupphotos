import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { LegStation } from "#components/trips/leg-station";

const meta = {
  component: LegStation,
  args: {
    title: "From",
    mode: "train",
    end: {
      day: "2026-09-20",
      spot: { latitude: 37.5539, longitude: 126.9699, label: "Seoul Station" },
    },
    photo: undefined,
    onChange: fn(),
  },
} satisfies Meta<typeof LegStation>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A leg starting at a station. */
export const Default: Story = {};
