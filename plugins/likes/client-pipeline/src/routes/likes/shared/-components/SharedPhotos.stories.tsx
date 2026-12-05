import type { Meta, StoryObj } from "@storybook/react-vite";
import { SharedPhotos } from "#routes/likes/shared/-components/SharedPhotos";
import { StorySharedLikesData } from "#routes/likes/shared/-utils/StorySharedLikesData";

/** The photos the Like lists share, with their suggested albums. */
function Photos() {
  return (
    <StorySharedLikesData>
      {(likes) => (
        <SharedPhotos
          shared={likes.shared}
          lists={likes.lists}
          saved={likes.saved}
          organize={likes.organize}
        />
      )}
    </StorySharedLikesData>
  );
}

const meta = {
  component: Photos,
  parameters: { route: { path: "/likes/shared/" } },
} satisfies Meta<typeof Photos>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The shared photos, all chosen. */
export const Default: Story = {};
