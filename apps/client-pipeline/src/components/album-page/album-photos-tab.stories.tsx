import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlbumPhotosTab } from "#components/album-page/album-photos-tab";
import { StoryAlbumPage } from "#utils/story-album";

const meta = {
  component: AlbumPhotosTab,
  decorators: [
    (Story) => (
      <StoryAlbumPage>
        <Story />
      </StoryAlbumPage>
    ),
  ],
} satisfies Meta<typeof AlbumPhotosTab>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The album's Photos tab. */
export const Default: Story = {};
