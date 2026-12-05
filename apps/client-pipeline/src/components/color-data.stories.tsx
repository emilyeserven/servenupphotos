import type { Meta, StoryObj } from "@storybook/react-vite";
import { ColorData, RawColorData } from "#components/color-data";

const bins = (hexes: string[]) =>
  hexes.map((hex, i) => ({
    from: i * 10,
    to: i * 10 + 10,
    hex,
    share: (i + 1) / (hexes.length * 3),
  }));

const meta = {
  component: ColorData,
  args: {
    colors: {
      average: { hex: "#6b7c8f", lab: { l: 51, a: -2, b: -10 }, hcl: { h: 250, c: 12, l: 51 } },
      buckets: [
        { name: "blue", hex: "#3b82f6", share: 0.42 },
        { name: "orange", hex: "#f97316", share: 0.18 },
        { name: "green", hex: "#22c55e", share: 0.1 },
      ],
      neutrals: { share: 0.3, histogram: bins(["#111", "#555", "#999", "#ddd"]) },
      lightness: 51,
      chroma: 24,
      peakChroma: 61,
      samples: 4096,
    },
  },
} satisfies Meta<typeof ColorData>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo's color analysis. */
export const Default: Story = {};

/** The raw numbers behind it. */
export const Raw: Story = {
  render: () => (
    <RawColorData
      samples={4096}
      raw={{
        spaces: [
          {
            name: "LCh",
            channels: [
              { name: "L", min: 2, p5: 10, median: 50, mean: 51, p95: 90, max: 99, stdDev: 20 },
            ],
          },
        ],
        histograms: {
          hue: bins(["#f00", "#ff0", "#0f0", "#0ff", "#00f"]),
          lightness: bins(["#111", "#777", "#eee"]),
          chroma: bins(["#888", "#a77", "#c44"]),
          saturation: bins(["#888", "#a77", "#c44"]),
        },
      }}
    />
  ),
};
