import type { Meta, StoryObj } from "@storybook/react-vite";
import { OfflineNotice } from "#components/offline-notice";

const meta = {
  component: OfflineNotice,
  args: {
    images: { checked: true, offline: true, message: "R2 couldn't be reached.", byPath: {} },
  },
} satisfies Meta<typeof OfflineNotice>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The notice when the images come from the offline copy. */
export const Default: Story = {};
