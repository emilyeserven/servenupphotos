import type { Meta, StoryObj } from "@storybook/react-vite";
import { Slot } from "#components/slot";
import { storyPhoto } from "@servenup/shared/utils/story-photos";

/** The photo viewer's buttons slot for one photo. */
function PhotoViewerButtons() {
  return <Slot id="photo-viewer.buttons" photo={storyPhoto} />;
}

const meta = { component: PhotoViewerButtons } satisfies Meta<typeof PhotoViewerButtons>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The slot drawn with every switched-on plugin's buttons. */
export const Default: Story = {};
