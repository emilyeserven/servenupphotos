import { useNavigate, useSearch } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { InstagramQueue } from "@/components/instagram-queue/queue-list";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface ScheduleTabsProps {
  /** The Calendar tab: the calendar of the coming weeks and its Instagram posts. */
  calendar: ReactNode;
  /** The Social Feed tab: the preview of the Instagram grid on a chosen day. */
  feed: ReactNode;
}

/**
 * The Instagram page's tabs: Calendar, Social Feed, and the Queue of posts the backend posts on its
 * own. The open tab is kept in the address (`?tab=feed`, `?tab=queue`), so a reload or a link opens
 * the same one.
 */
export function ScheduleTabs({ calendar, feed }: ScheduleTabsProps) {
  const { tab } = useSearch({ from: "/instagram" });
  const navigate = useNavigate({ from: "/instagram" });
  return (
    <Tabs
      value={tab ?? "calendar"}
      onValueChange={(next) =>
        void navigate({
          search: next === "feed" || next === "queue" ? { tab: next } : {},
          replace: true,
        })
      }
    >
      <TabsList>
        <TabsTrigger value="calendar">Calendar</TabsTrigger>
        <TabsTrigger value="feed">Social Feed</TabsTrigger>
        <TabsTrigger value="queue">Queue</TabsTrigger>
      </TabsList>
      <TabsContent value="calendar" className="flex flex-col gap-4">
        {calendar}
      </TabsContent>
      <TabsContent value="feed">{feed}</TabsContent>
      <TabsContent value="queue">
        <InstagramQueue />
      </TabsContent>
    </Tabs>
  );
}
