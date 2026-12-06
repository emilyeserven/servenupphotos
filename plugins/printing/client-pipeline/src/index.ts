import { PrinterIcon } from "lucide-react";
import { PrintingNav } from "#components/PrintingNav";
import { PrintingSettings } from "#components/PrintingSettings";
import type { PluginManifest } from "@servenup/client-pipeline/src/utils/plugin-manifest";

/**
 * Printing: the Print Quality and Print Queue pages (`src/routes/printing/`), their section in
 * the sidebar, and its Settings page for the print sizes (`plugins/printing/docs/README.md`).
 */
const manifest: PluginManifest = {
  id: "printing",
  slots: {
    "sidebar.nav-end": [PrintingNav],
  },
  settings: { title: "Printing", icon: PrinterIcon, component: PrintingSettings },
};

export default manifest;
