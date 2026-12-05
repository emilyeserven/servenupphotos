import type { Meta, StoryObj } from "@storybook/react-vite";
import { SearchedNote } from "#components/trip-lines/searched-note";

const meta = {
  component: SearchedNote,
  args: {
    ask: { mode: "train", from: [135.7586, 34.9858], to: [135.7727, 34.9671] },
    source: "overpass",
    finding: false,
    lines: { isSuccess: true, isFetching: false },
  },
} satisfies Meta<typeof SearchedNote>;

export default meta;

type Story = StoryObj<typeof meta>;

/** What a line search looked through. */
export const Default: Story = {};

/** While searching. */
export const Finding: Story = {
  args: { finding: true, lines: { isSuccess: false, isFetching: true } },
};
