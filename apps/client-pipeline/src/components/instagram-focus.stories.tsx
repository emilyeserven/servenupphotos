import type { Meta, StoryObj } from "@storybook/react-vite";
import { InstagramFocus } from "#components/instagram-focus";
import { PhotoFiles } from "#components/photo-files";

/** The focus picker for every photo file, once they're read. */
function Focus() {
  return <PhotoFiles>{(files) => <InstagramFocus photos={files.photos} />}</PhotoFiles>;
}

const meta = { component: Focus } satisfies Meta<typeof Focus>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Narrowing the photos the Instagram picker offers. */
export const Default: Story = {};
