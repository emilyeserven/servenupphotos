import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SocialPostsCard } from "#components/social-posts-card";
import { storyFile } from "#utils/story-data";

const meta = {
  component: SocialPostsCard,
  args: {
    value: [
      {
        id: "story-post",
        platform: "instagram",
        status: "planned",
        date: "2026-12-08",
        url: "",
        caption: "Lanterns at dusk.",
        hashtags: "#kyoto #night",
      },
    ],
    onChange: fn(),
    path: storyFile().path,
    calendarDate: null,
    disabled: false,
    photo: {},
  },
} satisfies Meta<typeof SocialPostsCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo with one planned post. */
export const Default: Story = {};

/** A photo with no posts. */
export const Empty: Story = { args: { value: [] } };
