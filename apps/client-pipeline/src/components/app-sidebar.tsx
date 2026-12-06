import { Link } from "@tanstack/react-router";
import { Camera } from "lucide-react";
import type * as React from "react";
import { QuickEditButton } from "#components/quick-edit-button";
import { SidebarCollapseButton } from "#components/sidebar-collapse-button";
import { NavGroup } from "#components/sidebar/nav-group";
import { Slot } from "#components/slot";
import { ThemeButton } from "#components/theme-button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "#components/ui/sidebar";
import { UploadButtons } from "#components/upload-buttons";
import { useNavGroups } from "#hooks/use-nav-groups";

/**
 * Floating sidebar navigation, adapted from shadcn's sidebar-04 block. Pages with pages under them, such as Tags, have a submenu
 * (`components/sidebar/`). Its buttons at the bottom switch
 * the color theme and collapse it to a rail of icons, each naming its page in a tooltip.
 */
/**
 * The slot at the end of each sidebar section that plugins add their own pages to, by the
 * section's title: Pipeline, Organize, Publish and Configuration.
 */
const sectionSlots: Partial<Record<string, (onNavigate: () => void) => React.ReactNode>> = {
  Pipeline: (onNavigate) => <Slot id="sidebar.pipeline" onNavigate={onNavigate} />,
  Organize: (onNavigate) => <Slot id="sidebar.organize" onNavigate={onNavigate} />,
  Publish: (onNavigate) => <Slot id="sidebar.publish" onNavigate={onNavigate} />,
  Configuration: (onNavigate) => <Slot id="sidebar.configuration" onNavigate={onNavigate} />,
};

export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
  const { isMobile, setOpenMobile } = useSidebar();
  const navGroups = useNavGroups();
  // On mobile the sidebar is a sheet over the page, so close it after navigating.
  const closeOnMobile = () => {
    if (isMobile) setOpenMobile(false);
  };

  return (
    <Sidebar variant="floating" collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" tooltip="Photo Pipeline" asChild>
              <Link to="/" onClick={closeOnMobile}>
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <Camera className="size-4" />
                </div>
                <div className="flex flex-col gap-0.5 leading-none">
                  <span className="font-medium">Photo Pipeline</span>
                  <span className="text-xs text-muted-foreground">Local control panel</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <UploadButtons onNavigate={closeOnMobile} />
        <QuickEditButton onNavigate={closeOnMobile} />
      </SidebarHeader>
      <SidebarContent>
        {navGroups.map((group) => (
          <NavGroup key={group.title} group={group} onNavigate={closeOnMobile}>
            {sectionSlots[group.title]?.(closeOnMobile)}
          </NavGroup>
        ))}
        <Slot id="sidebar.nav-end" onNavigate={closeOnMobile} />
      </SidebarContent>
      <SidebarFooter>
        <ThemeButton />
        <SidebarCollapseButton />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
