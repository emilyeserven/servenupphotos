import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { useAllPhotosRebuild } from "#components/all-photos-rebuild";
import { NewGroupCard } from "#components/organize-page/new-group-card";
import type { GroupKind } from "#queries/organize";

/** The card that adds an album or tag. */
function NewGroup({ kind }: { kind: GroupKind }) {
  const rebuild = useAllPhotosRebuild(false, fn());
  return (
    <NewGroupCard
      kind={kind}
      folder={`apps/portfolio/src/data/${kind}`}
      rebuild={rebuild}
      onSaved={fn()}
    />
  );
}

const meta = { component: NewGroup, args: { kind: "albums" } } satisfies Meta<typeof NewGroup>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Adding an album. */
export const Album: Story = {};

/** Adding a tag. */
export const Tag: Story = { args: { kind: "tags" } };
