import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PhotoCard } from "#components/add-photo/photo-picker";
import { storyImageFile } from "#utils/story-data";
import { storyExifMutation, useStoryMutation } from "#utils/story-mutation";

/** The picked photo's card, once its EXIF is read. */
function Card({ photo }: { photo?: File }) {
  const extract = useStoryMutation(storyExifMutation, photo);
  return <PhotoCard extract={extract} onReset={fn()} />;
}

const meta = {
  component: Card,
  loaders: [async () => ({ photo: await storyImageFile() })],
  render: (args, { loaded }) => <Card {...args} photo={loaded.photo as File} />,
} satisfies Meta<typeof Card>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A picked photo. */
export const Default: Story = {};
