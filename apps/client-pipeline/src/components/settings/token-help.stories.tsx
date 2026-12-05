import type { Meta, StoryObj } from "@storybook/react-vite";
import { ExternalLink, GitHubTokenHelp, R2TokenHelp } from "#components/settings/token-help";

const meta = {
  component: GitHubTokenHelp,
  args: { repo: "emilyeserven/servenupphotos" },
} satisfies Meta<typeof GitHubTokenHelp>;

export default meta;

type Story = StoryObj<typeof meta>;

/** How to make a GitHub token. */
export const GitHub: Story = {};

/** How to make an R2 token. */
export const R2: Story = { render: () => <R2TokenHelp bucket="servenup-photos" /> };

/** A link that opens in a new tab. */
export const Link: Story = {
  render: () => (
    <ExternalLink href="https://github.com/settings/tokens">GitHub tokens</ExternalLink>
  ),
};
