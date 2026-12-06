import { BotIcon } from "lucide-react";
import { HermesSettings } from "#components/HermesSettings";
import { SendToHermes } from "#components/SendToHermes";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Hermes: Send to Hermes above the answer boxes of the pages that pass their prompt (Bulk tagging,
 * Alt text, Album and Genre suggestions), and its Settings page for Hermes's address and API key
 * (`plugins/hermes/docs/README.md`).
 */
const manifest: PluginManifest = {
  id: "hermes",
  slots: {
    "paste-answer.send": [SendToHermes],
  },
  settings: { title: "Hermes", icon: BotIcon, component: HermesSettings },
};

export default manifest;
