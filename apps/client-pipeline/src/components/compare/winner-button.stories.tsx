import type { Meta, StoryObj } from "@storybook/react-vite";
import { WinnerButton } from "#components/compare/winner-button";
import { useCompareGroups } from "#hooks/use-compare-groups";

/** The first photo's Winner button. */
function Button() {
  const photo = useCompareGroups().photos[0];
  return photo ? <WinnerButton photo={photo} shortcut="W" /> : null;
}

const meta = { component: Button } satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that picks a photo as its group's winner. */
export const Default: Story = {};
