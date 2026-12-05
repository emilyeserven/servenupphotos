import { GalleryHorizontalIcon } from "lucide-react";
import { NavItem } from "@servenup/client-pipeline/src/components/sidebar/nav-item";
import type { PropsOf } from "@servenup/client-pipeline/src/utils/slot-props";

/** Related Photos in the sidebar's Organize section. */
export function RelatedPhotosNavItem({ onNavigate }: PropsOf<"sidebar.organize">) {
  return (
    <NavItem
      page={{ title: "Related Photos", url: "/related-photos", icon: GalleryHorizontalIcon }}
      onNavigate={onNavigate}
    />
  );
}
