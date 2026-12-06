import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChangelogDayCard } from "#routes/changelog/-components/ChangelogDayCard";

const meta = {
  component: ChangelogDayCard,
  args: {
    day: {
      day: "2026-12-04",
      entries: [
        {
          sha: "a487d3d",
          title: "Move camera overrides and metadata groups into plugins",
          pullRequest: 895,
          pullRequestUrl: "https://github.com/emilyeserven/servenupphotos/pull/895",
          commitUrl: "https://github.com/emilyeserven/servenupphotos/commit/a487d3d",
          author: "emilyeserven",
          date: "2026-12-04T22:10:00Z",
          photoData: false,
        },
        {
          sha: "b19c0e2",
          title: "Add photo data",
          commitUrl: "https://github.com/emilyeserven/servenupphotos/commit/b19c0e2",
          author: "emilyeserven",
          date: "2026-12-04T15:42:00Z",
          photoData: true,
        },
      ],
    },
  },
} satisfies Meta<typeof ChangelogDayCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One day's changes. */
export const Default: Story = {};
