import type { Meta, StoryObj } from "@storybook/react-vite";
import { OfflinePreviewsButton } from "#components/OfflinePreviews";
import { storyCombinedPhotos } from "@servenup/client-pipeline/src/utils/story-data";

const meta = {
  component: OfflinePreviewsButton,
  args: { photos: storyCombinedPhotos.slice(0, 6) },
} satisfies Meta<typeof OfflinePreviewsButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that keeps previews for offline use. */
export const Default: Story = {};
