import { FileTextIcon, LibraryIcon, ScissorsIcon, TagsIcon } from "lucide-react";
import { createElement } from "react";
import { PruneTagsCard } from "#components/PruneTagsCard";
import { TagLibraryCard } from "#components/TagLibraryCard";
import { BulkTaggingCard } from "#routes/tags/tools/-components/BulkTaggingCard";
import { TagDescriptionsCard } from "#routes/tags/tools/-components/TagDescriptionsCard";
import type { UpdateDataSection } from "@servenup/client-pipeline/src/components/update-data/sections";

/** One of the tag tools: a bulk change to the photos' tags or the tag files, on a page of its own. */
export interface TagTool extends UpdateDataSection {
  /** The line under its page's title. */
  description: string;
}

/**
 * Every tag tool, in the order the Tags submenu lists them under its Tools header. Each asks an LLM
 * (`llm`), so the submenu leaves them out while the LLM features are off.
 */
export const tagTools: readonly TagTool[] = [
  {
    slug: "bulk-tagging",
    title: "Bulk tagging",
    description: "Tags photos that have none, with an LLM's suggestions you review.",
    icon: TagsIcon,
    llm: true,
    render: () => createElement(BulkTaggingCard),
  },
  {
    slug: "tag-library",
    title: "Tag library",
    description: "Reworks the whole tag library at once, with an LLM's suggestions you review.",
    icon: LibraryIcon,
    llm: true,
    render: () => createElement(TagLibraryCard),
  },
  {
    slug: "tag-pruning",
    title: "Tag pruning",
    description: "Merges, removes or regroups tags with too few photos.",
    icon: ScissorsIcon,
    llm: true,
    render: () => createElement(PruneTagsCard),
  },
  {
    slug: "tag-descriptions",
    title: "Tag descriptions",
    description:
      "Writes descriptions for the tags that have none, or rewrites and judges the ones they have.",
    icon: FileTextIcon,
    llm: true,
    render: () => createElement(TagDescriptionsCard),
  },
];
