import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { UnselectedWinners } from "#components/compare/unselected-winners";
import { useCompareGroups } from "#hooks/use-compare-groups";
import { storyPhotoIds } from "#utils/story-data";

/** The winners picked for an unselected photo. */
function Winners() {
  return (
    <UnselectedWinners
      winners={storyPhotoIds.slice(0, 1)}
      photos={useCompareGroups().photos}
      onChange={fn()}
    />
  );
}

const meta = { component: Winners } satisfies Meta<typeof Winners>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One winner picked. */
export const Default: Story = {};
