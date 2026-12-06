import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlbumPhotosTab } from "#routes/albums/$id/-components/AlbumPhotosTab";
import { StoryAlbumPage } from "#routes/albums/$id/-utils/StoryAlbumPage";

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
