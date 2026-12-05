import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { QueueForm } from "#components/QueueForm";
import { usePostedPhotoFiles } from "@servenup/client-pipeline/src/components/social-post-date-picker";

/** The form for queueing the first photo file, planned for a coming day. */
function Form() {
  const file = usePostedPhotoFiles()[0];
  return file ? (
    <QueueForm
      planned={{ file, day: "2026-12-08", post: undefined }}
      caption="Morning light on the canal."
      onQueued={fn()}
    />
  ) : null;
}

const meta = { component: Form } satisfies Meta<typeof Form>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Queueing a planned photo, with its crop and caption. */
export const Default: Story = {};
