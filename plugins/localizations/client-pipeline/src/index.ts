import { LanguagesIcon } from "lucide-react";
import { createElement } from "react";
import { LocalizationFillCard } from "#components/LocalizationFillCard";
import { LocalizationsNavItem } from "#components/LocalizationsNavItem";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Localizations: the Localizations page (`src/routes/localizations/`), linked from the sidebar's
 * Organize section, and Update Data → Localizations, which asks an LLM to fill in the missing ones
 * (`plugins/localizations/docs/README.md`).
 */
const manifest: PluginManifest = {
  id: "localizations",
  localizesNames: true,
  slots: {
    "sidebar.organize": [LocalizationsNavItem],
  },
  updateDataSections: [
    {
      slug: "localizations",
      title: "Localizations",
      icon: LanguagesIcon,
      // It asks an LLM to fill in the missing names, so it's hidden while the LLM features are off.
      llm: true,
      render: () => createElement(LocalizationFillCard),
    },
  ],
};

export default manifest;
