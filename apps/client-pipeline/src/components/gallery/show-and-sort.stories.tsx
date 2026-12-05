import type { Meta, StoryObj } from "@storybook/react-vite";
import { ShowToggles, SortToggles } from "#components/gallery/show-and-sort";
import { storyGalleryFiles } from "#utils/story-gallery";

const meta = {
  component: ShowToggles,
  args: { files: storyGalleryFiles, search: { drafts: true } },
  parameters: { route: { path: "/gallery" } },
} satisfies Meta<typeof ShowToggles>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Which kinds of photos show. */
export const Default: Story = {};

/** How they're sorted. */
export const Sort: Story = { render: () => <SortToggles sort="taken" order="desc" /> };
