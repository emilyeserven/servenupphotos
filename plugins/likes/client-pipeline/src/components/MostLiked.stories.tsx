import type { Meta, StoryObj } from "@storybook/react-vite";
import { MostLiked, photoTitles } from "#components/MostLiked";
import { viewerLikes } from "#queries/likes";
import { StoryCombinedData } from "@servenup/client-pipeline/src/utils/story-combined";

/** The most-liked photos of the sample Like lists. */
function Liked() {
  return (
    <StoryCombinedData>
      {(data) => <MostLiked viewers={viewerLikes(data)} titles={photoTitles(data)} />}
    </StoryCombinedData>
  );
}

const meta = { component: Liked } satisfies Meta<typeof Liked>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The photos the most people liked. */
export const Default: Story = {};

/** No Like lists yet. */
export const Empty: Story = { render: () => <MostLiked viewers={[]} titles={new Map()} /> };
