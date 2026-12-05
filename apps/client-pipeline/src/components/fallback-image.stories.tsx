import type { Meta, StoryObj } from "@storybook/react-vite";
import { FallbackImage } from "#components/fallback-image";
import { storyFile } from "#utils/story-data";

const meta = {
  component: FallbackImage,
  args: { src: storyFile().imageUrl ?? "", alt: "A photo", className: "w-64" },
} satisfies Meta<typeof FallbackImage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** An image that loads. */
export const Default: Story = {};

/** An image that fails, showing its fallback. */
export const Fallback: Story = {
  args: { src: "https://cdn.servenupphotos.net/missing.webp", fallback: storyFile(1).imageUrl },
};
