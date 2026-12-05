import type { Meta, StoryObj } from "@storybook/react-vite";
import { FewPhotos, NewTagSections, PhotoSections } from "#components/tag-library/library-sections";
import { storyLibraryPreview, storyToggle } from "#utils/story-tag-library";

const meta = {
  component: NewTagSections,
  args: { preview: storyLibraryPreview, toggle: storyToggle },
} satisfies Meta<typeof NewTagSections>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The new, renamed and described tags. */
export const Default: Story = {};

/** The changes to photos' tags. */
export const Photos: Story = { render: (args) => <PhotoSections {...args} /> };

/** The tags with few photos. */
export const Few: Story = { render: (args) => <FewPhotos preview={args.preview} /> };
