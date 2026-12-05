import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchDrawing } from "#components/sketch-drawing";
import { MONTH_SKETCH_SIZE } from "#utils/route-sketch";

const meta = {
  component: SketchDrawing,
  args: {
    sketch: {
      lines: [
        { points: "3,28 12,20 22,22 30,10 45,4", mode: "train", onLine: true },
        { points: "22,22 26,29 40,27", mode: "walk", onLine: false },
      ],
      visits: [
        { x: 3, y: 28 },
        { x: 30, y: 10 },
        { x: 40, y: 27 },
      ],
      bounds: { west: 135.7, south: 34.9, east: 135.8, north: 35.05 },
    },
  },
} satisfies Meta<typeof SketchDrawing>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A day's route at its small size. */
export const Default: Story = {};

/** The same route at a month's size. */
export const Large: Story = { args: { size: MONTH_SKETCH_SIZE } };
