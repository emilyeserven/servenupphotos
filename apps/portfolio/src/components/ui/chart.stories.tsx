import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bar, BarChart, XAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "#components/ui/chart";

const data = [
  { month: "Jan", photos: 12 },
  { month: "Feb", photos: 30 },
  { month: "Mar", photos: 18 },
  { month: "Apr", photos: 42 },
];

const meta = { component: ChartContainer } satisfies Meta<typeof ChartContainer>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A bar chart with its tooltip. */
export const Default: Story = {
  args: {
    config: { photos: { label: "Photos", color: "var(--chart-1)" } },
    className: "h-64 w-[32rem]",
    children: (
      <BarChart data={data}>
        <XAxis dataKey="month" />
        <ChartTooltip
          content={<ChartTooltipContent labelFormatter={String} valueFormatter={String} />}
        />
        <Bar dataKey="photos" fill="var(--color-photos)" radius={4} />
      </BarChart>
    ),
  },
};
