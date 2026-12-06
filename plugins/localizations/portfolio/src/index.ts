import { ScriptDisplaySetting } from "#components/ScriptDisplaySetting";
import type { PortfolioPluginManifest } from "@servenup/portfolio/src/utils/plugin-manifest";

/**
 * Localizations on the portfolio: the Settings page's Script display, which writes place, city and
 * country names in English, romanized, phonetically or in their local script
 * (`plugins/localizations/docs/on-the-portfolio.md`).
 */
const manifest: PortfolioPluginManifest = {
  id: "localizations",
  scriptDisplay: true,
  slots: {
    "settings.script-display": [ScriptDisplaySetting],
  },
};

export default manifest;
