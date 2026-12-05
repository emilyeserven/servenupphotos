import type { Meta, StoryObj } from "@storybook/react-vite";
import { ParentCard } from "#components/group-detail/parent-card";
import type { GroupKind } from "#queries/organize";
import { StoryOrganize } from "#utils/story-organize";

/** The parent card of the first album or tag. */
function Parent({ kind }: { kind: GroupKind }) {
  return (
    <StoryOrganize>
      {(organize) => {
        const group = (kind === "tags" ? organize.tags : organize.albums)[0];
        return group ? <ParentCard kind={kind} group={group} organize={organize} /> : null;
      }}
    </StoryOrganize>
  );
}

const meta = { component: Parent, args: { kind: "albums" } } satisfies Meta<typeof Parent>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Choosing an album's parent. */
export const Album: Story = {};

/** Choosing a tag's parent. */
export const Tag: Story = { args: { kind: "tags" } };
