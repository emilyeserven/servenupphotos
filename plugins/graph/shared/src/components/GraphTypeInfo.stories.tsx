import type { Meta, StoryObj } from "@storybook/react-vite";
import { GraphTypeInfo } from "#components/GraphTypeInfo";

const meta = {
  component: GraphTypeInfo,
  args: {
    type: "bar",
    name: "Bar",
    fit: { fit: "best", reason: "A few dozen years, each with plenty of photos." },
  },
} satisfies Meta<typeof GraphTypeInfo>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A bar graph, the best fit for the axes. */
export const Best: Story = {};

/** A pie, a poor fit for so many slices. */
export const Poor: Story = {
  args: {
    type: "pie",
    name: "Pie",
    fit: { fit: "poor", reason: "Too many slices to tell apart." },
  },
};
