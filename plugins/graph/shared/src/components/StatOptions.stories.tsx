import type { Meta, StoryObj } from "@storybook/react-vite";
import { StatOptions } from "#components/StatOptions";

/** The stats as a dropdown's options, in a dropdown. */
function Options({ leaveOut }: { leaveOut?: string[] }) {
  return (
    <select className="rounded-md border p-1 text-sm">
      <StatOptions leaveOut={leaveOut} />
    </select>
  );
}

const meta = { component: Options } satisfies Meta<typeof Options>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Every stat, by section. */
export const Default: Story = {};

/** Every stat but the year. */
export const LeaveOut: Story = { args: { leaveOut: ["year"] } };
