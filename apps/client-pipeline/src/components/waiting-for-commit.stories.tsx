import type { Meta, StoryObj } from "@storybook/react-vite";
import { SavedInApp, WaitingForCommit } from "#components/waiting-for-commit";

const meta = {
  component: WaitingForCommit,
  args: { pullRequestUrl: "https://github.com/emilyeserven/servenupphotos/pull/812" },
} satisfies Meta<typeof WaitingForCommit>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A save waiting in the open pull request. */
export const Default: Story = {};

/** A save that Commit will open a pull request for. */
export const NoPullRequest: Story = { args: { pullRequestUrl: undefined } };

/** The note that a save is kept in the app. */
export const InApp: Story = { render: () => <SavedInApp what="The photo" /> };
