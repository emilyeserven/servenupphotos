import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PhotoBackdrop } from "#components/photo-backdrop";
import { storyPhotos } from "@servenup/shared/utils/story-photos";

const meta = {
  component: PhotoBackdrop,
  args: { photos: storyPhotos.slice(0, 6), onShow: fn() },
  decorators: [
    (Story) => (
      <div className="relative h-[32rem]">
        <Story />
      </div>
    ),
  ],
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof PhotoBackdrop>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Photos turning behind the page, one after another. */
export const Default: Story = {};
