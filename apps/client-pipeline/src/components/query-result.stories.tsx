import type { Meta, StoryObj } from "@storybook/react-vite";
import { QueryResult, ReadingNote } from "#components/query-result";

/** A read in one of its states, with the text it read once it's done. */
function Read({ state }: { state: "pending" | "error" | "done" }) {
  const query = {
    isPending: state === "pending",
    isError: state === "error",
    error: state === "error" ? new Error("GitHub said no.") : null,
    data: state === "done" ? "The read text." : undefined,
  };
  return (
    <QueryResult query={query} pendingLabel="Reading…">
      {(text) => <p className="text-sm">{text}</p>}
    </QueryResult>
  );
}

const meta = { component: Read, args: { state: "done" } } satisfies Meta<typeof Read>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A finished read. */
export const Done: Story = {};

/** While it reads. */
export const Pending: Story = { args: { state: "pending" } };

/** A read that failed. */
export const Failed: Story = { args: { state: "error" } };

/** The note shown while something reads. */
export const Note: Story = { render: () => <ReadingNote label="Reading the photo files…" /> };
