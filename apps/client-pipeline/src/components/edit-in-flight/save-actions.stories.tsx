import type { Meta, StoryObj } from "@storybook/react-vite";
import { SaveActions, SaveStatus } from "#components/edit-in-flight/save-actions";
import { storyEditable, useStoryEdit } from "#utils/story-edit";

/** The Photo page's save buttons, or its save status. */
function Actions({ status }: { status: boolean }) {
  const { edit, save } = useStoryEdit();
  return status ? (
    <SaveStatus file={storyEditable.file} edit={edit} save={save} />
  ) : (
    <SaveActions edit={edit} save={save} />
  );
}

const meta = { component: Actions, args: { status: false } } satisfies Meta<typeof Actions>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The save buttons. */
export const Default: Story = {};

/** Whether the photo is saved. */
export const Status: Story = { args: { status: true } };
