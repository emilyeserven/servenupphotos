import type { Meta, StoryObj } from "@storybook/react-vite";
import { R2Details } from "#components/r2-upload/details";
import { useR2Upload } from "#components/r2-upload/use-r2-upload";
import { storyImageFile } from "#utils/story-data";

/** The R2 details of a picked photo that isn't uploaded yet. */
function Details({ photo }: { photo?: File }) {
  const r2 = useR2Upload(null);
  return photo ? <R2Details r2={r2} photo={photo} missing={[]} /> : null;
}

const meta = {
  component: Details,
  loaders: [async () => ({ photo: await storyImageFile() })],
  render: (args, { loaded }) => <Details {...args} photo={loaded.photo as File} />,
} satisfies Meta<typeof Details>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo not uploaded yet. */
export const Default: Story = {};
