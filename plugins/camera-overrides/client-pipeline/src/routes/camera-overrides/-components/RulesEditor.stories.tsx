import type { Meta, StoryObj } from "@storybook/react-vite";
import { deleteOverrideMutation, saveOverrideMutation } from "#queries/overrides";
import { RulesEditor } from "#routes/camera-overrides/-components/RulesEditor";
import { storyCombinedPhotos } from "@servenup/client-pipeline/src/utils/story-data";

/** A camera's rules, saved once. */
function Editor() {
  const saved = {
    id: "x-t5",
    camera: "X-T5",
    rules: [{ when: null, set: { camera: "FUJIFILM X-T5" } }],
  };
  return (
    <RulesEditor
      subject="camera"
      name="X-T5"
      saved={saved}
      photos={storyCombinedPhotos.slice(0, 20)}
      make={(rules) => ({ ...saved, rules })}
      alone={(next) => ({ cameras: [next], lenses: [] })}
      save={saveOverrideMutation}
      remove={deleteOverrideMutation}
    />
  );
}

const meta = { component: Editor } satisfies Meta<typeof Editor>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A camera override's rules. */
export const Default: Story = {};
