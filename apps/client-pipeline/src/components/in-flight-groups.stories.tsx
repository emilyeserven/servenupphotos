import type { Meta, StoryObj } from "@storybook/react-vite";
import { AllGroupFiles } from "#components/in-flight-groups";
import { useInFlight } from "#hooks/use-in-flight";

/** The album, tag and genre files in the photo data pull request, once it's read. */
function PullRequestGroupFiles({ rebuilding }: { rebuilding: boolean }) {
  const { data } = useInFlight();
  return data ? <AllGroupFiles shown={data} rebuilding={rebuilding} /> : null;
}

const meta = { component: PullRequestGroupFiles, args: { rebuilding: false } } satisfies Meta<
  typeof PullRequestGroupFiles
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The pull request's album, tag and genre files. */
export const Default: Story = {};
