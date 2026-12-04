import { HeartHandshakeIcon, HeartIcon } from "lucide-react";
import { NavItem } from "@servenup/client-pipeline/src/components/sidebar/nav-item";
import type { PropsOf } from "@servenup/client-pipeline/src/utils/slot-props";

/** User Likes in the sidebar's Publish section, with Shared Likes under it. */
export function LikesNavItem({ onNavigate }: PropsOf<"sidebar.publish">) {
  return (
    <NavItem
      page={{
        title: "User Likes",
        url: "/likes",
        icon: HeartIcon,
        exact: true,
        children: [{ title: "Shared Likes", url: "/likes/shared", icon: HeartHandshakeIcon }],
      }}
      onNavigate={onNavigate}
    />
  );
}
