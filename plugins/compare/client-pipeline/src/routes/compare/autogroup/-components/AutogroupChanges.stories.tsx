import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import {
  MergeRow,
  RemovalRow,
  SuggestionRow,
} from "#routes/compare/autogroup/-components/AutogroupChanges";
import { useStoryAutogroupAnswer } from "#routes/compare/autogroup/-utils/story-autogroup";

/** One of the answer's changes, chosen. */
function Change({ kind }: { kind: "group" | "merge" | "removal" }) {
  const answer = useStoryAutogroupAnswer();
  const choice = { chosen: true, disabled: false, onChange: fn() };
  if (kind === "merge") return <MergeRow merge={answer.merges[0]!} {...choice} />;
  if (kind === "removal") return <RemovalRow removal={answer.removals[0]!} {...choice} />;
  return <SuggestionRow group={answer.groups[0]!} {...choice} />;
}

const meta = { component: Change, args: { kind: "group" } } satisfies Meta<typeof Change>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A new group. */
export const Group: Story = {};

/** Two groups merged. */
export const Merge: Story = { args: { kind: "merge" } };

/** A group removed. */
export const Removal: Story = { args: { kind: "removal" } };
