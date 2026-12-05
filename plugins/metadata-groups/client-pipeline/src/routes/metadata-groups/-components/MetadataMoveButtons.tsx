import { useMutation } from "@tanstack/react-query";
import { ArrowDownIcon, ArrowUpIcon } from "lucide-react";
import { type MetaGroupFile, saveMetaGroupMutation } from "#queries/groups";
import { childrenOf, movedGroups } from "#routes/metadata-groups/-utils/meta-groups";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";

interface MetaMoveButtonsProps {
  group: MetaGroupFile;
  /** The field's groups. */
  groups: MetaGroupFile[];
}

/**
 * Moves a group one place up or down among the groups in the same parent, saving the new order of
 * each group whose place changes, each as a change waiting for Commit.
 */
export function MetaMoveButtons({ group, groups }: MetaMoveButtonsProps) {
  const save = useMutation(saveMetaGroupMutation);
  const siblings = childrenOf(groups, group.parent ?? "");
  const at = siblings.findIndex((g) => g.id === group.id);
  const move = (by: -1 | 1) => {
    for (const moved of movedGroups(siblings, group.id, by)) save.mutate(moved);
  };
  return (
    <span className="flex shrink-0 gap-0.5">
      <Button
        size="icon-xs"
        variant="ghost"
        aria-label={`Move ${group.name} up`}
        disabled={at <= 0}
        onClick={() => move(-1)}
      >
        <ArrowUpIcon aria-hidden />
      </Button>
      <Button
        size="icon-xs"
        variant="ghost"
        aria-label={`Move ${group.name} down`}
        disabled={at === -1 || at === siblings.length - 1}
        onClick={() => move(1)}
      >
        <ArrowDownIcon aria-hidden />
      </Button>
    </span>
  );
}
