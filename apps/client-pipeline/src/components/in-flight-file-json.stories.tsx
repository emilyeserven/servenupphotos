import type { Meta, StoryObj } from "@storybook/react-vite";
import { AllPhotosMark, FileJson } from "#components/in-flight-file-json";
import { storyFile } from "#utils/story-data";

const meta = { component: FileJson, args: { file: storyFile() } } satisfies Meta<typeof FileJson>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A file's JSON, with its changes from the base branch. */
export const Default: Story = {};

/** A file that couldn't be read. */
export const Unreadable: Story = {
  args: { file: { path: storyFile().path, error: "Unexpected token" } },
};

/** The mark saying whether the file is in ALLPHOTOS.json. */
export const Mark: Story = {
  render: () => <AllPhotosMark inAllPhotos={false} rebuilding={false} />,
};
