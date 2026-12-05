import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ImageLightbox } from "#components/image-lightbox";
import { storyFile } from "#utils/story-data";

const meta = {
  component: ImageLightbox,
  args: {
    open: true,
    onClose: fn(),
    title: "Amsterdam Canal",
    src: storyFile().imageUrl ?? "",
    description: "The photo at full size.",
  },
} satisfies Meta<typeof ImageLightbox>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo open at full size. */
export const Default: Story = {};

/** With a footer under the photo. */
export const WithFooter: Story = {
  args: { footer: <p className="text-sm text-white">1 of 12</p> },
};
