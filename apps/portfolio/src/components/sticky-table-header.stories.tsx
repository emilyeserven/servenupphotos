import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef } from "react";
import { StickyTableHeader } from "#components/sticky-table-header";

/** A tall table in a scroller, whose header row stays at the top as it scrolls. */
function StickyDemo() {
  const tableRef = useRef<HTMLTableElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const header = (
    <tr>
      <th className="p-2 text-left">Title</th>
      <th className="p-2 text-left">Place</th>
    </tr>
  );
  return (
    <div ref={scrollerRef} className="h-64 overflow-auto">
      <StickyTableHeader tableRef={tableRef} scrollerRef={scrollerRef} columns={2}>
        {header}
      </StickyTableHeader>
      <table ref={tableRef} className="w-full text-sm">
        <thead>{header}</thead>
        <tbody>
          {Array.from({ length: 40 }, (_, i) => (
            <tr key={i}>
              <td className="p-2">Photo {i + 1}</td>
              <td className="p-2">Kyoto</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const meta = { component: StickyDemo } satisfies Meta<typeof StickyDemo>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A table's header that stays in view while the table scrolls. */
export const Default: Story = {};
