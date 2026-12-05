import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { RemoveFile, RemovedNotice } from "#components/remove-in-flight-file";
import { storyFile } from "#utils/story-data";

const meta = {
  component: RemoveFile,
  args: {
    file: { ...storyFile(), inAllPhotos: true },
    images: { checked: true, byPath: {} },
    onRemoved: fn(),
  },
} satisfies Meta<typeof RemoveFile>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that takes a file out of the pull request. */
export const Default: Story = {};

/** What shows once a file and its image are removed. */
export const Removed: Story = {
  render: () => (
    <RemovedNotice
      result={{
        path: storyFile().path,
        before: {},
        image: { key: "photos/DSCF1234.webp", deleted: true },
      }}
      onDismiss={fn()}
    />
  ),
};
