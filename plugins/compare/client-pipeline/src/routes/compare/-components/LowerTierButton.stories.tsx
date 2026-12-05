import type { Meta, StoryObj } from "@storybook/react-vite";
import { useGroups } from "#hooks/use-groups";
import { LowerTierButton } from "#routes/compare/-components/LowerTierButton";

/** The first photo's Lower Tier button. */
function Button() {
  const photo = useGroups().photos[0];
  return photo ? <LowerTierButton photo={photo} shortcut="L" /> : null;
}

const meta = { component: Button } satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that moves a photo to the Lower Tier. */
export const Default: Story = {};
