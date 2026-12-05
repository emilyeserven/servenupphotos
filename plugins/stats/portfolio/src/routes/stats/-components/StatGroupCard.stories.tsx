import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { StatGroupCard } from "#routes/stats/-components/StatGroupCard";
import { photos } from "@servenup/shared/utils/all-photos";
import { STAT_SECTIONS } from "@servenup/shared/utils/stats";

/** The first group of the Gear section, made from every photo. */
const gear = STAT_SECTIONS[0]!.groups[0]!.build([...photos]);

const meta = {
  component: StatGroupCard,
  args: { group: gear, focuses: [], onClearFocus: fn() },
} satisfies Meta<typeof StatGroupCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A group whose rows open their photos on the Grid. */
export const Default: Story = {};

/** A group that narrows another, its first row chosen. */
export const Narrowing: Story = {
  args: { group: gear, chosen: gear.rows[0]?.label, onNarrow: fn() },
};

/** A group narrowed by a row of another. */
export const Narrowed: Story = {
  args: {
    focuses: [
      {
        title: gear.title,
        target: "cameras",
        row: gear.rows[0]!,
        filter: gear.rows[0]?.filter ?? {},
      },
    ],
  },
};
