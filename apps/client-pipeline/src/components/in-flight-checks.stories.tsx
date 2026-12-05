import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileChecks } from "#components/in-flight-checks";
import { useInFlight } from "#hooks/use-in-flight";

/** The checks of each file in the photo data pull request, once they're read. */
function PullRequestFileChecks() {
  const { data } = useInFlight();
  return data ? <FileChecks data={data} /> : <p className="text-sm">Reading the pull request…</p>;
}

const meta = { component: PullRequestFileChecks } satisfies Meta<typeof PullRequestFileChecks>;

export default meta;

type Story = StoryObj<typeof meta>;

/** What's wrong with each file in the pull request, if anything. */
export const Default: Story = {};
