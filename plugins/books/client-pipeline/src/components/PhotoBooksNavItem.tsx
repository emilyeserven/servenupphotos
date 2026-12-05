import { BookOpenIcon } from "lucide-react";
import { NavItem } from "@servenup/client-pipeline/src/components/sidebar/nav-item";
import type { PropsOf } from "@servenup/client-pipeline/src/utils/slot-props";

/** Photo Books in the sidebar's Publish section. */
export function PhotoBooksNavItem({ onNavigate }: PropsOf<"sidebar.publish">) {
  return (
    <NavItem
      page={{ title: "Photo Books", url: "/books", icon: BookOpenIcon }}
      onNavigate={onNavigate}
    />
  );
}
