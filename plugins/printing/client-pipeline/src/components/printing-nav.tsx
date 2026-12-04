import { PrinterCheckIcon, PrinterIcon } from "lucide-react";
import { NavGroup } from "@servenup/client-pipeline/src/components/sidebar/nav-group";
import type { PropsOf } from "@servenup/client-pipeline/src/utils/slot-props";

/** The Printing section of the sidebar: Print Quality and Print Queue. */
export function PrintingNav({ onNavigate }: PropsOf<"sidebar.nav-end">) {
  return (
    <NavGroup
      group={{
        title: "Printing",
        items: [
          { title: "Print Quality", url: "/printing", icon: PrinterCheckIcon, exact: true },
          { title: "Print Queue", url: "/printing/queue", icon: PrinterIcon },
        ],
      }}
      onNavigate={onNavigate}
    />
  );
}
