import { CalendarDaysIcon, ListChecksIcon } from "lucide-react";
import { NavItem } from "@servenup/client-pipeline/src/components/sidebar/nav-item";
import type { PropsOf } from "@servenup/client-pipeline/src/utils/slot-props";

/** Instagram in the sidebar's Publish section, with Planned Posts under it. */
export function InstagramNavItem({ onNavigate }: PropsOf<"sidebar.publish">) {
  return (
    <NavItem
      page={{
        title: "Instagram",
        url: "/instagram",
        icon: CalendarDaysIcon,
        exact: true,
        children: [{ title: "Planned Posts", url: "/instagram/planned", icon: ListChecksIcon }],
      }}
      onNavigate={onNavigate}
    />
  );
}
