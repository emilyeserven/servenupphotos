import type { Meta, StoryObj } from "@storybook/react-vite";
import { TagPromptButton } from "#components/edit-in-flight/tag-prompt-button";
import { NO_DETAILS } from "#components/photo-details";
import { storyEditable } from "#utils/story-edit";

const meta = {
  component: TagPromptButton,
  args: {
    imageUrl: storyEditable.image.url,
    details: { ...NO_DETAILS, title: "Lanterns at dusk" },
    exif: { city: "Kyoto", state: null, country: "Japan", gpsPosition: null, createDate: null },
  },
} satisfies Meta<typeof TagPromptButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that copies the tag prompt. */
export const Default: Story = {};
