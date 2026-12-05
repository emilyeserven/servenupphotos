import type { Meta, StoryObj } from "@storybook/react-vite";
import { PixelationCheck } from "#components/quality-check/pixelation-check";
import { useStoryAutogroupPhotos } from "#utils/story-compare";

/** The pixelation check over every photo. */
function Check() {
  const photos = useStoryAutogroupPhotos();
  return <PixelationCheck photos={photos} every={photos} />;
}

const meta = { component: Check } satisfies Meta<typeof Check>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Photos with faces or license plates to pixelate. */
export const Default: Story = {};
