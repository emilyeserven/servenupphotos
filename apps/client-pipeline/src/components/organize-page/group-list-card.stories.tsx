import type { Meta, StoryObj } from "@storybook/react-vite";
import { useQuery } from "@tanstack/react-query";
import { GroupListCard } from "#components/organize-page/group-list-card";
import { type GroupKind, organizeQuery } from "#queries/organize";

/** The list of every album or tag, read from the /api fixtures. */
function List({ kind }: { kind: GroupKind }) {
  const organize = useQuery(organizeQuery);
  return (
    <GroupListCard kind={kind} organize={organize} label={kind === "tags" ? "Tags" : "Albums"} />
  );
}

const meta = { component: List, args: { kind: "albums" } } satisfies Meta<typeof List>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Every album. */
export const Albums: Story = {};

/** Every genre. */
export const Genres: Story = { args: { kind: "genres" } };
