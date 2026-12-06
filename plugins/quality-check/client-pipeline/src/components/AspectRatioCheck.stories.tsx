import type { Meta, StoryObj } from "@storybook/react-vite";
import { AspectRatioCheck } from "#components/AspectRatioCheck";
import { useStoryAutogroupPhotos } from "@servenup/client-pipeline/src/utils/story-compare";

/** The aspect ratio check over every photo. */
function Check() {
  return <AspectRatioCheck photos={useStoryAutogroupPhotos()} />;
}

const meta = { component: Check } satisfies Meta<typeof Check>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Photos whose crop isn't a house aspect ratio. */
export const Default: Story = {};
