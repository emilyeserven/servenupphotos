import type { Meta, StoryObj } from "@storybook/react-vite";
import { FacePixelationCard } from "#components/FacePixelationCard";
import { storyEditable, useStoryEdit } from "@servenup/client-pipeline/src/utils/story-edit";

/** The Pixelation card for the sample photo. */
function Card() {
  const { edit, save } = useStoryEdit();
  return <FacePixelationCard editable={storyEditable} edit={edit} save={save} disabled={false} />;
}

const meta = { component: Card } satisfies Meta<typeof Card>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Pixelating faces and license plates. */
export const Default: Story = {};
