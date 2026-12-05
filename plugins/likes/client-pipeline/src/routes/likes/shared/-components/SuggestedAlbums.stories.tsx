import type { Meta, StoryObj } from "@storybook/react-vite";
import { SuggestedAlbums } from "#routes/likes/shared/-components/SuggestedAlbums";
import { StorySharedLikesData } from "#routes/likes/shared/-utils/StorySharedLikesData";

/** The albums suggested for the shared photos, grouped as the URL says. */
function Albums() {
  return (
    <StorySharedLikesData>
      {(likes) => (
        <SuggestedAlbums
          photos={likes.shared.map((like) => like.id)}
          lists={likes.lists}
          saved={likes.saved}
          organize={likes.organize}
        />
      )}
    </StorySharedLikesData>
  );
}

const meta = {
  component: Albums,
  parameters: { route: { path: "/likes/shared/" } },
} satisfies Meta<typeof Albums>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One album for every shared photo. */
export const OneAlbum: Story = {};

/** Albums by where the photos were taken. */
export const ByLocation: Story = {
  parameters: { route: { path: "/likes/shared/", url: "/likes/shared/?by=location" } },
};

/** Albums by what the photos show. */
export const ByTheme: Story = {
  parameters: { route: { path: "/likes/shared/", url: "/likes/shared/?by=theme" } },
};
