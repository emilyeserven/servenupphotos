import type { Meta, StoryObj } from "@storybook/react-vite";
import { OriginalFacesCards } from "#components/OriginalFacesCards";
import { StoryOriginal, storyOriginalPhoto } from "#utils/story-original";

/** The crop and faces cards for photo 281's original. */
function Faces() {
  return (
    <StoryOriginal>
      {(original, entry) => (
        <OriginalFacesCards
          original={original}
          entry={entry}
          saved={storyOriginalPhoto}
          blocked={false}
        />
      )}
    </StoryOriginal>
  );
}

const meta = { component: Faces } satisfies Meta<typeof Faces>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The part of the original the edit shows, and its pixelated areas. */
export const Default: Story = {};
