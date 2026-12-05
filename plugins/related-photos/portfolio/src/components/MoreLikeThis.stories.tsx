import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { MoreLikeThis, RelatedButton } from "#components/MoreLikeThis";
import { storyPhoto } from "@servenup/shared/utils/story-photos";

const meta = {
  component: MoreLikeThis,
  args: { photo: storyPhoto, onShow: fn() },
} satisfies Meta<typeof MoreLikeThis>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The More like this drawer of related photos. */
export const Drawer: Story = {};

/** The photo viewer's button that opens it. */
export const Button: Story = {
  render: (args) => (
    <div className="bg-black p-2">
      <RelatedButton {...args} />
    </div>
  ),
};
