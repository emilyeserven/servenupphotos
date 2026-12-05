import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { LuckyRowsSelect, ShuffleButton } from "#routes/lucky/-components/LuckyControls";
import { LUCKY_ROWS } from "#routes/lucky/-utils/lucky";

const meta = {
  component: LuckyRowsSelect,
  args: { rows: 3, choices: LUCKY_ROWS.map((rows) => ({ rows, photos: rows * 5 })) },
  parameters: { route: { path: "/lucky/" } },
} satisfies Meta<typeof LuckyRowsSelect>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The dropdown of how many photos to draw, on the default 3 rows. */
export const Rows: Story = {};

/** The Shuffle button. */
export const Shuffle: Story = { render: () => <ShuffleButton onShuffle={fn()} /> };
