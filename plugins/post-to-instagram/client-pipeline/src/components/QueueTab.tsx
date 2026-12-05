import { InstagramQueue } from "#components/InstagramQueue";
import { TabsContent, TabsTrigger } from "@servenup/client-pipeline/src/components/ui/tabs";

/** The Queue tab's button on the Instagram page (`?tab=queue`). */
export function QueueTabTrigger() {
  return <TabsTrigger value="queue">Queue</TabsTrigger>;
}

/** The Queue tab: the posts the backend posts on its own, soonest first. */
export function QueueTabPanel() {
  return (
    <TabsContent value="queue">
      <InstagramQueue />
    </TabsContent>
  );
}
