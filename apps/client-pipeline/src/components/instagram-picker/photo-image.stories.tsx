import type { Meta, StoryObj } from "@storybook/react-vite";
import { PhotoImage } from "#components/instagram-picker/photo-image";
import { DecidedPhotoFiles } from "#components/photo-files";

/** The first decided photo's image. */
function FirstImage() {
  return (
    <DecidedPhotoFiles>
      {(photos) => (photos[0] ? <PhotoImage photo={photos[0]} /> : null)}
    </DecidedPhotoFiles>
  );
}

const meta = { component: FirstImage } satisfies Meta<typeof FirstImage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo in the picker. */
export const Default: Story = {};
