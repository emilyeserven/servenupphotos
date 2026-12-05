import type { Meta, StoryObj } from "@storybook/react-vite";
import { AboutCard, GroupLink } from "#components/group-detail/about-card";
import type { GroupKind } from "#queries/organize";
import { storyAlbum } from "#utils/story-data";
import { StoryOrganize } from "#utils/story-organize";

/** The About card of the first album or tag. */
function About({ kind }: { kind: GroupKind }) {
  return (
    <StoryOrganize>
      {(organize) => {
        const group = (kind === "tags" ? organize.tags : organize.albums)[0];
        return group ? <AboutCard kind={kind} group={group} organize={organize} /> : null;
      }}
    </StoryOrganize>
  );
}

const meta = { component: About, args: { kind: "albums" } } satisfies Meta<typeof About>;

export default meta;

type Story = StoryObj<typeof meta>;

/** An album's About card. */
export const Album: Story = {};

/** A tag's About card. */
export const Tag: Story = { args: { kind: "tags" } };

/** The link to an album's page. */
export const Link: Story = { render: () => <GroupLink kind="albums" group={storyAlbum} /> };
