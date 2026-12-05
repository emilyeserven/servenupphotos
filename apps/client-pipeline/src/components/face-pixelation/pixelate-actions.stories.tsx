import type { Meta, StoryObj } from "@storybook/react-vite";
import { PixelateActions } from "#components/face-pixelation/pixelate-actions";
import { useFaceEditor } from "#components/face-pixelation/use-face-editor";
import { usePixelateSave } from "#components/face-pixelation/use-pixelate-save";
import { storyEditable, useStoryEdit } from "#utils/story-edit";

const saved = [{ x: 0.4, y: 0.3, width: 0.1, height: 0.12, blocks: 8 }];

/** The Pixelate buttons for the sample photo, with one area added. */
function Actions() {
  const { edit, save } = useStoryEdit();
  const pixelate = usePixelateSave(storyEditable, edit, save);
  const editor = useFaceEditor([], saved);
  return <PixelateActions editor={editor} saved={[]} pixelate={pixelate} locked={false} />;
}

const meta = { component: Actions } satisfies Meta<typeof Actions>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Pixelating one new area. */
export const Default: Story = {};
