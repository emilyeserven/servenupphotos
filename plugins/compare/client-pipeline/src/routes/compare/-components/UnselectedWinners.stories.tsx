import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { useGroups } from "#hooks/use-groups";
import { UnselectedWinners } from "#routes/compare/-components/UnselectedWinners";
import { storyPhotoIds } from "@servenup/client-pipeline/src/utils/story-data";

/** The winners picked for an unselected photo. */
function Winners() {
  return (
    <UnselectedWinners
      winners={storyPhotoIds.slice(0, 1)}
      photos={useGroups().photos}
      onChange={fn()}
    />
  );
}

const meta = { component: Winners } satisfies Meta<typeof Winners>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One winner picked. */
export const Default: Story = {};
