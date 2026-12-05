import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { GenerateCaption, NoTemplates } from "#components/generate-caption";
import { newSocialPost } from "#utils/social-posts";
import { storyCombinedPhotos } from "#utils/story-data";

const meta = {
  component: GenerateCaption,
  args: {
    post: newSocialPost(),
    photo: storyCombinedPhotos[0]!,
    disabled: false,
    onGenerate: fn(),
  },
} satisfies Meta<typeof GenerateCaption>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Making a caption from a template. */
export const Default: Story = {};

/** The note when there are no caption templates. */
export const Empty: Story = { render: () => <NoTemplates /> };
