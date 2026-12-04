import type { NavGroup as NavGroupData } from "#components/sidebar/nav-groups";
import { NavItem } from "#components/sidebar/nav-item";
import { SidebarGroup, SidebarGroupLabel, SidebarMenu } from "#components/ui/sidebar";

/** One section of the sidebar, such as Organize: its name over its pages. */
export function NavGroup({ group, onNavigate }: { group: NavGroupData; onNavigate: () => void }) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel className="text-sm text-sidebar-foreground">
        {group.title}
      </SidebarGroupLabel>
      <SidebarMenu>
        {group.items.map((page) => (
          <NavItem key={page.url} page={page} onNavigate={onNavigate} />
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
