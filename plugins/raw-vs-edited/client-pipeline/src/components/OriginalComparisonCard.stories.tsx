import type { Meta, StoryObj } from "@storybook/react-vite";
import { OriginalComparisonCard } from "#components/OriginalComparisonCard";
import { StoryOriginal, storyOriginalPhoto } from "#utils/story-original";

/** The comparison card for photo 281's original. */
function Comparison({ blocked }: { blocked: boolean }) {
  return (
    <StoryOriginal>
      {(original, entry) => (
        <OriginalComparisonCard
          original={original}
          entry={entry}
          saved={storyOriginalPhoto}
          blocked={blocked}
        />
      )}
    </StoryOriginal>
  );
}

const meta = { component: Comparison, args: { blocked: false } } satisfies Meta<typeof Comparison>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The edit next to its original, shown on the portfolio. */
export const Default: Story = {};

/** Off while the photo is saving. */
export const Blocked: Story = { args: { blocked: true } };
