import type { Meta, StoryObj } from "@storybook/react-vite";
import { DeleteImageButton } from "#components/bucket-delete";

const image = {
  key: "photos/59124cb186a8-20161216-092741.jpg",
  url: "https://cdn.servenupphotos.net/photos/59124cb186a8-20161216-092741.jpg",
  size: 8_400_000,
  modified: "2026-10-25T05:17:19Z",
};

const meta = {
  component: DeleteImageButton,
  args: {
    image,
    copies: [{ ...image, key: image.key.replace(".jpg", "-large.webp"), size: 400_000 }],
    state: "unsaved",
  },
} satisfies Meta<typeof DeleteImageButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Deleting an image nothing uses. */
export const Unsaved: Story = {};

/** Deleting an image a photo in the pull request uses. */
export const InFlight: Story = { args: { state: "in-flight", pullRequest: 90 } };
