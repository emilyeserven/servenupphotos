import type { Meta, StoryObj } from "@storybook/react-vite";
import { AllPhotosRebuild, CommitButton } from "#components/all-photos-rebuild";

const meta = { component: AllPhotosRebuild } satisfies Meta<typeof AllPhotosRebuild>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The line saying whether ALLPHOTOS.json has every change. */
export const Default: Story = {};

/** The Commit button on its own. */
export const Commit: Story = { render: () => <CommitButton /> };

/** The Commit button as an outline. */
export const CommitOutline: Story = { render: () => <CommitButton variant="outline" /> };
