import type { Meta, StoryObj } from "@storybook/react-vite";
import { Star, StarOff } from "lucide-react";
import { fn } from "storybook/test";
import { BulkMarkCard } from "#components/gallery/bulk-mark-card";
import { storyGalleryFiles } from "#utils/story-gallery";

const meta = {
  component: BulkMarkCard,
  args: {
    files: storyGalleryFiles,
    selection: new Set(storyGalleryFiles.slice(0, 3).map((file) => file.path)),
    title: "Favorites",
    description: "Marks the chosen photos as favorites.",
    markLabel: (photos) => `Mark ${photos}`,
    markIcon: <Star />,
    clearLabel: "Clear the mark",
    clearIcon: <StarOff />,
    doneMessage: (marked, photos) => `${marked ? "Marked" : "Cleared"} ${photos}.`,
    setMark: fn(),
  },
} satisfies Meta<typeof BulkMarkCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Marking three chosen photos. */
export const Default: Story = {};
