import type { Meta, StoryObj } from "@storybook/react-vite";
import { InstagramFocus } from "#components/InstagramFocus";
import { withDays } from "#utils/instagram-files";
import { PhotoFiles } from "@servenup/client-pipeline/src/components/photo-files";

/** The focus picker for every photo file, once they're read. */
function Focus() {
  return (
    <PhotoFiles>
      {(files) => <InstagramFocus photos={withDays(files.photos, new Map())} />}
    </PhotoFiles>
  );
}

const meta = { component: Focus } satisfies Meta<typeof Focus>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Narrowing the photos the Instagram picker offers. */
export const Default: Story = {};
