import type { Meta, StoryObj } from "@storybook/react-vite";
import { AutogroupReview } from "#routes/compare/autogroup/-components/AutogroupReview";
import { useStoryAutogroupAnswer } from "#routes/compare/autogroup/-utils/story-autogroup";

/** The review of the sample Autogroup answer. */
function Review() {
  return <AutogroupReview answer={useStoryAutogroupAnswer()} />;
}

const meta = { component: Review } satisfies Meta<typeof Review>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The LLM's groups, to check before saving. */
export const Default: Story = {};
