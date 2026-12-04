import { QueueForm } from "#components/queue-form";
import { QueueTabPanel, QueueTabTrigger } from "#components/queue-tab";
import { PostToInstagramSettingsCard } from "#components/settings-card";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Post Directly to Instagram: the queue of posts the backend posts to Instagram at their time, the
 * form on Planned Posts that queues one, and the token in Settings (`docs/post-to-instagram.md`).
 */
const manifest: PluginManifest = {
  id: "post-to-instagram",
  slots: {
    "instagram.tab-list": [QueueTabTrigger],
    "instagram.tab-panels": [QueueTabPanel],
    "instagram-planned.photo": [QueueForm],
    "settings.cards": [PostToInstagramSettingsCard],
  },
};

export default manifest;
