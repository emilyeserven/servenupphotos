import type { Meta, StoryObj } from "@storybook/react-vite";
import { ListsCard } from "#routes/likes/shared/-components/ListsCard";
import { StorySharedLikesData } from "#routes/likes/shared/-utils/StorySharedLikesData";

/** The card of Like lists, every one chosen. */
function Lists() {
  return (
    <StorySharedLikesData>
      {({ lists, shared }) => <ListsCard viewers={lists} chosen={lists} shared={shared.length} />}
    </StorySharedLikesData>
  );
}

const meta = {
  component: Lists,
  parameters: { route: { path: "/likes/shared/" } },
} satisfies Meta<typeof Lists>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Every Like list chosen, with how many photos they share. */
export const Default: Story = {};
