import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileCompareButton, GalleryCompareButton } from "#components/CompareButton";
import { storyFile } from "@servenup/client-pipeline/src/utils/story-data";

const meta = { component: FileCompareButton, args: { file: storyFile() } } satisfies Meta<
  typeof FileCompareButton
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that puts a photo in flight, or a draft, in a compare group. */
export const Default: Story = {};

/** As an icon, in a Gallery tile. */
export const Gallery: Story = { render: (args) => <GalleryCompareButton {...args} /> };
