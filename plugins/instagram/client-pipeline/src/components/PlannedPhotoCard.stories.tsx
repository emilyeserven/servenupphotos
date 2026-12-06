import type { Meta, StoryObj } from "@storybook/react-vite";
import { PlannedPhotoView } from "#components/PlannedPhotoCard";
import { usePostedPhotoFiles } from "@servenup/client-pipeline/src/components/social-post-date-picker";

/** The first photo file planned for a day. */
function Planned({ day }: { day: string }) {
  const files = usePostedPhotoFiles();
  const file = files[0];
  return file ? (
    <PlannedPhotoView planned={{ file, day, post: undefined }} today="2026-12-05" />
  ) : null;
}

const meta = { component: Planned, args: { day: "2026-12-08" } } satisfies Meta<typeof Planned>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo planned for a coming day. */
export const Default: Story = {};

/** A photo planned for a day that's gone by. */
export const Past: Story = { args: { day: "2026-12-01" } };
