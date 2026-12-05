import type { Meta, StoryObj } from "@storybook/react-vite";
import { WinnerButton } from "#routes/compare/-components/WinnerButton";
import { useGroups } from "#hooks/use-groups";

/** The first photo's Winner button. */
function Button() {
  const photo = useGroups().photos[0];
  return photo ? <WinnerButton photo={photo} shortcut="W" /> : null;
}

const meta = { component: Button } satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that picks a photo as its group's winner. */
export const Default: Story = {};
