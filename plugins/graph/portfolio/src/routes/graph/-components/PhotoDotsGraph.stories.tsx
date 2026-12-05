import type { Meta, StoryObj } from "@storybook/react-vite";
import { PhotoDotsGraph } from "#routes/graph/-components/PhotoDotsGraph";
import { photoDots } from "#routes/graph/-utils/graph-photo-dots";
import { storyGraph, storyGraphPhotos } from "@servenup/graph-shared/src/utils/story-graph";

const meta = {
  component: PhotoDotsGraph,
  args: {
    data: photoDots(storyGraphPhotos, storyGraph({ type: "photos", x: "year" })),
    xName: "Year",
  },
  parameters: { route: { path: "/graph/" } },
} satisfies Meta<typeof PhotoDotsGraph>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Each year's photos as a column of dots, one per photo. */
export const Default: Story = {};
