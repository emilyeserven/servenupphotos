import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { NewPhotoActions, TitleAction, UploadSteps } from "#components/add-photo/photo-actions";
import { useR2Upload } from "#components/r2-upload/use-r2-upload";
import { storyImageFile, storySanitized } from "#utils/story-data";
import { storyExifMutation, useStoryMutation } from "#utils/story-mutation";

/** The save and upload buttons for a picked photo whose EXIF is read. */
function Actions({ photo }: { photo?: File }) {
  const extract = useStoryMutation(storyExifMutation, photo);
  const r2 = useR2Upload(null);
  return (
    <NewPhotoActions
      extract={extract}
      sanitized={storySanitized}
      identity={{ file: "DSCF1234.jpg", gpsPosition: null, createDate: null }}
      groups={{ albums: [], tags: [], genres: [] }}
      crop={null}
      r2={r2}
      onSaved={fn()}
    />
  );
}

/** The upload steps for a picked photo. */
function Steps({ photo }: { photo: File }) {
  const r2 = useR2Upload(null);
  return <UploadSteps photo={photo} r2={r2} crop={null} onCropChange={fn()} saved={false} />;
}

const meta = {
  component: Actions,
  loaders: [async () => ({ photo: await storyImageFile() })],
  render: (args, { loaded }) => <Actions {...args} photo={loaded.photo as File} />,
} satisfies Meta<typeof Actions>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Saving a new photo. */
export const Default: Story = {};

/** The steps to upload it. */
export const Upload: Story = { render: (_, { loaded }) => <Steps photo={loaded.photo as File} /> };

/** The button that copies the title prompt. */
export const Title: Story = { render: () => <TitleAction chosen={false} /> };
