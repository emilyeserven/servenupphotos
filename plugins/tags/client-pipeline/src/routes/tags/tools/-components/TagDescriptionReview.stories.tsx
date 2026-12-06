import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  TagDescriptionReview,
  useSaveDescriptions,
} from "#routes/tags/tools/-components/TagDescriptionReview";
import { storyTags } from "@servenup/client-pipeline/src/utils/story-data";

/** The LLM's descriptions for two tags. */
function Review() {
  const save = useSaveDescriptions();
  const [first, second] = storyTags;
  return (
    <TagDescriptionReview
      read={{
        found: [
          { id: first!.id, description: "Narrow lanes between buildings.", current: "" },
          {
            id: second!.id,
            description: "Art set up in public places.",
            current: "Art.",
            reason: "It says more.",
          },
        ],
        unknown: [],
      }}
      save={save}
    />
  );
}

const meta = { component: Review } satisfies Meta<typeof Review>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Two descriptions to check before saving. */
export const Default: Story = {};
