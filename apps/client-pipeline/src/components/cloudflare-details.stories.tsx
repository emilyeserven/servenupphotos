import type { Meta, StoryObj } from "@storybook/react-vite";
import { CloudflareFailureDetails } from "#components/cloudflare-details";

const meta = {
  component: CloudflareFailureDetails,
  args: { error: new Error("R2 said no") },
} satisfies Meta<typeof CloudflareFailureDetails>;

export default meta;

type Story = StoryObj<typeof meta>;

/** An error that isn't from R2, which shows nothing. */
export const NotR2: Story = {};
