import type { Meta, StoryObj } from "@storybook/react-vite";
import { LowerTierButton } from "#components/compare/lower-tier-button";
import { useCompareGroups } from "#hooks/use-compare-groups";

/** The first photo's Lower Tier button. */
function Button() {
  const photo = useCompareGroups().photos[0];
  return photo ? <LowerTierButton photo={photo} shortcut="L" /> : null;
}

const meta = { component: Button } satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that moves a photo to the Lower Tier. */
export const Default: Story = {};
