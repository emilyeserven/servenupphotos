import type { Meta, StoryObj } from "@storybook/react-vite";
import { RawVsEditedLink } from "#components/RawVsEditedLink";
import { storyPhoto } from "@servenup/shared/utils/story-photos";

const meta = {
  component: RawVsEditedLink,
  args: { photo: storyPhoto },
  decorators: [
    (Story) => (
      <div className="bg-black p-2">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof RawVsEditedLink>;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * The photo viewer's Raw vs Edited button, drawn only for a photo whose unedited original is shown
 * on the portfolio, so nothing for a photo without one.
 */
export const Default: Story = {};
