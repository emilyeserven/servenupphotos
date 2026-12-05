import type { Meta, StoryObj } from "@storybook/react-vite";
import { R2Button } from "#components/r2-upload/r2-button";
import { useR2Upload } from "#components/r2-upload/use-r2-upload";
import { storyImageFile } from "#utils/story-data";

/** The R2 button for a picked photo. */
function Button({ photo }: { photo?: File }) {
  const r2 = useR2Upload(null);
  return photo ? <R2Button r2={r2} photo={photo} /> : null;
}

const meta = {
  component: Button,
  loaders: [async () => ({ photo: await storyImageFile() })],
  render: (args, { loaded }) => <Button {...args} photo={loaded.photo as File} />,
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that uploads the photo to R2. */
export const Default: Story = {};
