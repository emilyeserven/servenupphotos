import type { ReactNode } from "react";
import type { NavGroup as NavGroupData } from "#components/sidebar/nav-groups";
import { NavItem } from "#components/sidebar/nav-item";
import { SidebarGroup, SidebarGroupLabel, SidebarMenu } from "#components/ui/sidebar";

interface NavGroupProps {
  group: NavGroupData;
  /** Closes the sidebar's sheet on a phone after a link is followed. */
  onNavigate: () => void;
  /** More pages after the group's own, such as a slot plugins add pages to. */
  children?: ReactNode;
}

/** One section of the sidebar, such as Organize: its name over its pages. */
export function NavGroup({ group, onNavigate, children }: NavGroupProps) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel className="text-sm text-sidebar-foreground">
        {group.title}
      </SidebarGroupLabel>
      <SidebarMenu>
        {group.items.map((page) => (
          <NavItem key={page.url} page={page} onNavigate={onNavigate} />
        ))}
        {children}
      </SidebarMenu>
    </SidebarGroup>
  );
}
