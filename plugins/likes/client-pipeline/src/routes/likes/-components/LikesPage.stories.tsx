import type { Meta, StoryObj } from "@storybook/react-vite";
import { ViewerLikesPage } from "#routes/likes/-components/LikesPage";

const meta = {
  component: ViewerLikesPage,
  parameters: { route: { path: "/likes/" } },
} satisfies Meta<typeof ViewerLikesPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The User Likes page. */
export const Default: Story = {};
