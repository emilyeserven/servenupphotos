import type { Meta, StoryObj } from "@storybook/react-vite";
import { VersionPreviews } from "#components/version-previews";
import { storyImageFile } from "#utils/story-data";

/** The resized versions of a picked photo, once it's drawn. */
function Previews({ photo }: { photo?: File }) {
  return photo ? <VersionPreviews photo={photo} /> : null;
}

const meta = {
  component: Previews,
  loaders: [async () => ({ photo: await storyImageFile() })],
  render: (args, { loaded }) => <Previews {...args} photo={loaded.photo as File} />,
} satisfies Meta<typeof Previews>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Every version a photo is resized to. */
export const Default: Story = {};
