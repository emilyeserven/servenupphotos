import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { CompareLightbox } from "#components/compare/compare-lightbox";
import { useCompareGroups } from "#hooks/use-compare-groups";

/** The lightbox open on the first photo. */
function Lightbox() {
  const photos = useCompareGroups().photos.slice(0, 4);
  return (
    <CompareLightbox photos={photos} openPath={photos[0]?.file.path ?? null} onOpenPath={fn()} />
  );
}

const meta = { component: Lightbox } satisfies Meta<typeof Lightbox>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo opened large. */
export const Default: Story = {};
