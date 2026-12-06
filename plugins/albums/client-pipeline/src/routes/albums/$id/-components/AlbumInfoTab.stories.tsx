import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlbumInfoTab } from "#routes/albums/$id/-components/AlbumInfoTab";
import { StoryAlbumPage } from "#routes/albums/$id/-utils/StoryAlbumPage";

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
