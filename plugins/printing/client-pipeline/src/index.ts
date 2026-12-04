import { PrintingNav } from "#components/printing-nav";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Printing: the Print Quality and Print Queue pages (`src/routes/printing/`), and their section in
 * the sidebar (`docs/printing.md`).
 */
const manifest: PluginManifest = {
  id: "printing",
  slots: {
    "sidebar.nav-end": [PrintingNav],
  },
};

export default manifest;
