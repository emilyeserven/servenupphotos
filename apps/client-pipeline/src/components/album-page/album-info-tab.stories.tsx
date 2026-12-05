import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlbumInfoTab } from "#components/album-page/album-info-tab";
import { StoryAlbumPage } from "#utils/story-album";

const meta = {
  component: AlbumInfoTab,
  decorators: [
    (Story) => (
      <StoryAlbumPage>
        <Story />
      </StoryAlbumPage>
    ),
  ],
} satisfies Meta<typeof AlbumInfoTab>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The album's Info tab. */
export const Default: Story = {};
