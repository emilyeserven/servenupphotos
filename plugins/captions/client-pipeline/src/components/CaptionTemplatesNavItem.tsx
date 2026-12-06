import { MessageSquareTextIcon } from "lucide-react";
import { NavItem } from "@servenup/client-pipeline/src/components/sidebar/nav-item";
import type { PropsOf } from "@servenup/client-pipeline/src/utils/slot-props";

/** Captions, the Caption Templates page, in the sidebar's Publish section. */
export function CaptionTemplatesNavItem({ onNavigate }: PropsOf<"sidebar.publish">) {
  return (
    <NavItem
      page={{ title: "Captions", url: "/captions", icon: MessageSquareTextIcon }}
      onNavigate={onNavigate}
    />
  );
}
