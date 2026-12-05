import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { FileSection } from "#components/in-flight-page/file-section";
import { storyFile } from "#utils/story-data";

const meta = {
  component: FileSection,
  args: {
    file: { ...storyFile(), inAllPhotos: true },
    images: { checked: true, byPath: {} },
    rebuilding: false,
    baseBranch: "main",
    onRemoved: fn(),
  },
} satisfies Meta<typeof FileSection>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One photo file in the pull request. */
export const Default: Story = {};

/** A file not in ALLPHOTOS.json yet. */
export const NotCombined: Story = { args: { file: { ...storyFile(), inAllPhotos: false } } };
