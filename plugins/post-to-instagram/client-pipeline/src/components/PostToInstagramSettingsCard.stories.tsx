import type { Meta, StoryObj } from "@storybook/react-vite";
import { PostToInstagramSettingsCard } from "#components/PostToInstagramSettingsCard";

const meta = { component: PostToInstagramSettingsCard } satisfies Meta<
  typeof PostToInstagramSettingsCard
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Post Directly to Instagram's page in Settings, with its token saved. */
export const Default: Story = {};
