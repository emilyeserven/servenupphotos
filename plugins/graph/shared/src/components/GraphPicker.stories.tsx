import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChartColumn } from "lucide-react";
import { GraphPicker } from "#components/GraphPicker";

/** A picker with two sections, each showing its own text. */
function Picker() {
  return (
    <GraphPicker
      label="Type"
      Icon={ChartColumn}
      sections={[
        ["counts", "Counts", "Bars, lines and pies of how many photos have each value."],
        ["pairs", "Pairs", "Scatterplots and heatmaps of two stats together."],
      ]}
    >
      {(section) => <p className="p-2 text-sm">The {section} graphs.</p>}
    </GraphPicker>
  );
}

const meta = { component: Picker } satisfies Meta<typeof Picker>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A picker's button, opening its sections. */
export const Default: Story = {};
