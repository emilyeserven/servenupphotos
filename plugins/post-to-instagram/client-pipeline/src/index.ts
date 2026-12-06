import { SendIcon } from "lucide-react";
import { PostToInstagramSettingsCard } from "#components/PostToInstagramSettingsCard";
import { QueueForm } from "#components/QueueForm";
import { QueueTabPanel, QueueTabTrigger } from "#components/QueueTab";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Post Directly to Instagram: the queue of posts the backend posts to Instagram at their time, the
 * form on Planned Posts that queues one, and the token on its Settings page (`plugins/post-to-instagram/docs/README.md`).
 */
const manifest: PluginManifest = {
  id: "post-to-instagram",
  slots: {
    "instagram.tab-list": [QueueTabTrigger],
    "instagram.tab-panels": [QueueTabPanel],
    "instagram-planned.photo": [QueueForm],
  },
  settings: {
    title: "Post Directly to Instagram",
    icon: SendIcon,
    component: PostToInstagramSettingsCard,
  },
};

export default manifest;
