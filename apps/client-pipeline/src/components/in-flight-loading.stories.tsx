import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  DraftsSkeleton,
  EmptySection,
  PhotoFilesSkeleton,
  PullRequestCardSkeleton,
  PullRequestSummarySkeleton,
} from "#components/in-flight-loading";

const meta = { component: PullRequestSummarySkeleton } satisfies Meta<
  typeof PullRequestSummarySkeleton
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The pull request's summary while it loads. */
export const Summary: Story = {};

/** The pull request's card while it loads. */
export const Card: Story = { render: () => <PullRequestCardSkeleton /> };

/** The photo files while they load. */
export const PhotoFiles: Story = { render: () => <PhotoFilesSkeleton /> };

/** The drafts while they load. */
export const Drafts: Story = { render: () => <DraftsSkeleton /> };

/** A section with nothing in it. */
export const Empty: Story = {
  render: () => <EmptySection title="Drafts">No drafts waiting.</EmptySection>,
};
