import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { GitHubSaveCard, PublishSuccess } from "#components/github-save";
import { storyFile, storySanitized } from "#utils/story-data";

const meta = {
  component: GitHubSaveCard,
  args: { file: storyFile().photoName, sanitized: storySanitized, onSaved: fn() },
} satisfies Meta<typeof GitHubSaveCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Saving a photo's JSON as a change waiting for Commit. */
export const Default: Story = {};

/** What saving says once it's done. */
export const Saved: Story = {
  render: () => (
    <PublishSuccess
      result={{
        path: storyFile().path,
        pullRequestUrl: "https://github.com/emilyeserven/servenupphotos/pull/90",
        pullRequestNumber: 90,
        data: storyFile().data,
      }}
    />
  ),
};
