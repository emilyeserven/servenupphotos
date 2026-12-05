import type { Meta, StoryObj } from "@storybook/react-vite";
import { EditButton, KindBadge } from "#components/gallery/kind-mark";
import { storyGalleryFile } from "#utils/story-gallery";

const meta = { component: KindBadge, args: { kind: "draft" } } satisfies Meta<typeof KindBadge>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A draft's badge. */
export const Draft: Story = {};

/** Every kind's badge. */
export const All: Story = {
  render: () => (
    <div className="flex gap-2">
      {(["published", "draft", "undecided", "lowerTier"] as const).map((kind) => (
        <KindBadge key={kind} kind={kind} />
      ))}
    </div>
  ),
};

/** The button that opens a photo on the Photo page. */
export const Edit: Story = { render: () => <EditButton file={storyGalleryFile()} /> };
