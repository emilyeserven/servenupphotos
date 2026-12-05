import type { Meta, StoryObj } from "@storybook/react-vite";
import { FinishComparing } from "#components/compare/finish-comparing";
import { useCompareGroups } from "#hooks/use-compare-groups";

/** Finishing the first compare group. */
function Finish() {
  const compare = useCompareGroups();
  const group = compare.groups[0] ?? { name: "Lanterns", photos: compare.photos.slice(0, 3) };
  return <FinishComparing group={group} />;
}

const meta = { component: Finish } satisfies Meta<typeof Finish>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Choosing what happens to the photos that didn't win. */
export const Default: Story = {};
