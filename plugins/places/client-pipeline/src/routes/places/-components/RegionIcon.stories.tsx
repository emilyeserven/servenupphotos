import type { Meta, StoryObj } from "@storybook/react-vite";
import { RegionIcon } from "#routes/places/-components/RegionIcon";

const meta = { component: RegionIcon, args: { kind: "city" } } satisfies Meta<typeof RegionIcon>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A city. */
export const City: Story = {};

/** Every kind side by side. */
export const All: Story = {
  render: () => (
    <div className="flex gap-3">
      {(["country", "state", "city", "place", "exact"] as const).map((kind) => (
        <RegionIcon key={kind} kind={kind} />
      ))}
    </div>
  ),
};
