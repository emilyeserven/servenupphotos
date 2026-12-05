import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ComparePhotoCard } from "#components/compare/compare-photo-card";
import { useCompareGroups } from "#hooks/use-compare-groups";

/** The first photo's card. */
function Card() {
  const photo = useCompareGroups().photos[0];
  return photo ? <ComparePhotoCard photo={photo} onOpen={fn()} /> : null;
}

const meta = { component: Card } satisfies Meta<typeof Card>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One photo in a compare group. */
export const Default: Story = {};
