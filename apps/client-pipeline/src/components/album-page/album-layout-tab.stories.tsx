import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlbumLayoutTab } from "#components/album-page/album-layout-tab";
import { StoryAlbumPage } from "#utils/story-album";

const meta = {
  component: AlbumLayoutTab,
  decorators: [
    (Story) => (
      <StoryAlbumPage>
        <Story />
      </StoryAlbumPage>
    ),
  ],
} satisfies Meta<typeof AlbumLayoutTab>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The album's Layout tab. */
export const Default: Story = {};
