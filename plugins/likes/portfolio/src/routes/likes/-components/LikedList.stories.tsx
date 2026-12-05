import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { LikedList } from "#routes/likes/-components/LikedList";
import { storyPhotos } from "@servenup/shared/utils/story-photos";

const meta = {
  component: LikedList,
  args: { photos: storyPhotos.slice(0, 4), service: "discord", onService: fn() },
} satisfies Meta<typeof LikedList>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The list to send the photographer, written for Discord. */
export const Discord: Story = {};

/** The list as plain text. */
export const Text: Story = { args: { service: "text" } };
