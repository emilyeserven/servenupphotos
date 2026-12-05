import type { Meta, StoryObj } from "@storybook/react-vite";
import { CopyPhotoLinkButton } from "#components/copy-photo-link-button";
import { storyPhoto } from "@servenup/shared/utils/story-photos";

const meta = { component: CopyPhotoLinkButton, args: { id: storyPhoto.id } } satisfies Meta<
  typeof CopyPhotoLinkButton
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that copies a link to the photo. */
export const Default: Story = {};
