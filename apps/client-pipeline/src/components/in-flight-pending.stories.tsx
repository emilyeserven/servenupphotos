import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileLink, FileStatus, NoPullRequest } from "#components/in-flight-pending";
import { useInFlight } from "#hooks/use-in-flight";

const meta = {
  component: FileLink,
  args: {
    fileUrl: "https://github.com/emilyeserven/servenupphotos/blob/main/photos/DSCF4800.json",
    name: "DSCF4800.json",
  },
} satisfies Meta<typeof FileLink>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A link to a file on GitHub. */
export const Link: Story = {};

/** A file's status, waiting for Commit. */
export const Status: Story = { render: () => <FileStatus status="added" pending /> };

/** What shows when there's no photo data pull request. */
export const NoPullRequestOpen: Story = {
  render: function Render() {
    const { data } = useInFlight();
    return data ? <NoPullRequest data={{ ...data, pullRequest: null }} /> : <></>;
  },
};
