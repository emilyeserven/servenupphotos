import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlbumLayoutTab } from "#routes/albums/$id/-components/AlbumLayoutTab";
import { StoryAlbumPage } from "#routes/albums/$id/-utils/StoryAlbumPage";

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
