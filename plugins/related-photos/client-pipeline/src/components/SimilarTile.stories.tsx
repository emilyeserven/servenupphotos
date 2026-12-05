import type { Meta, StoryObj } from "@storybook/react-vite";
import { SimilarTile } from "#components/SimilarTile";
import { storySavedPhoto } from "@servenup/client-pipeline/src/utils/story-data";

const meta = {
  component: SimilarTile,
  args: { photo: storySavedPhoto() },
  decorators: [
    (Story) => (
      <div className="w-32">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SimilarTile>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A related photo's tile. */
export const Default: Story = {};
