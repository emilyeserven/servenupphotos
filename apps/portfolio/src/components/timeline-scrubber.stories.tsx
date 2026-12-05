import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { TimelineScrubber } from "#components/timeline-scrubber";

/** A list of month sections under a header, with the scrubber beside it. */
function ScrubberDemo({ byDay }: { byDay: boolean }) {
  const [list, setList] = useState<HTMLElement | null>(null);
  const [above, setAbove] = useState<HTMLElement | null>(null);
  const months = Array.from(
    { length: 24 },
    (_, i) => `${2023 + Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, "0")}`,
  );
  return (
    <div>
      <h1 ref={setAbove} className="text-2xl">
        Timeline
      </h1>
      <div ref={setList}>
        {months.map((month) => (
          <section key={month} data-month={month} className="h-40 border-b text-sm">
            {month}
          </section>
        ))}
      </div>
      <TimelineScrubber list={list} above={above} byDay={byDay} />
    </div>
  );
}

const meta = { component: ScrubberDemo, args: { byDay: false } } satisfies Meta<
  typeof ScrubberDemo
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The scrubber, which shows once the header is scrolled away. */
export const Default: Story = {};
