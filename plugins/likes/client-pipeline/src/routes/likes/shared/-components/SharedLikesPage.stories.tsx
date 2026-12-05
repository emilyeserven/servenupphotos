import type { Meta, StoryObj } from "@storybook/react-vite";
import { SharedLikesPage } from "#routes/likes/shared/-components/SharedLikesPage";

const meta = {
  component: SharedLikesPage,
  parameters: { route: { path: "/likes/shared/" } },
} satisfies Meta<typeof SharedLikesPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Shared Likes page, comparing every Like list. */
export const Default: Story = {};
