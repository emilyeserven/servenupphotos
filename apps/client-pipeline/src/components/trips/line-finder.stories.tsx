import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { LineFinder } from "#components/trips/line-finder";

const meta = {
  component: LineFinder,
  args: {
    mode: "train",
    ends: [
      [126.9699, 37.5539],
      [129.0426, 35.1156],
    ],
    onLine: fn(),
  },
} satisfies Meta<typeof LineFinder>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Finding the train line between two stations. */
export const Default: Story = {};

/** A line already found. */
export const Found: Story = { args: { line: { id: 1, name: "Gyeongbu Line KTX" } } };
