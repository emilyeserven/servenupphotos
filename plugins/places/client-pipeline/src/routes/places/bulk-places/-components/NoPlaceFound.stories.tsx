import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  NoPlaceFound,
  NoPlaceFoundNote,
} from "#routes/places/bulk-places/-components/NoPlaceFound";
import { storyFile } from "@servenup/client-pipeline/src/utils/story-data";

const meta = {
  component: NoPlaceFound,
  args: { path: storyFile().path, reasoning: "The photo shows a beach with no landmarks." },
} satisfies Meta<typeof NoPlaceFound>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo the LLM found no place for. */
export const Default: Story = {};

/** The note over the photos with no place. */
export const Note: Story = { render: () => <NoPlaceFoundNote count={3} /> };
