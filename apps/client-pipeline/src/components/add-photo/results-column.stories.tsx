import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ResultsColumn } from "#components/add-photo/results-column";
import { NO_DETAILS } from "#components/photo-details";
import { NO_FIELD_RULES } from "#utils/field-rules";
import { storyImageFile, storySanitized } from "#utils/story-data";
import { storyExifMutation, useStoryMutation } from "#utils/story-mutation";

/** The fields beside a picked photo, once its EXIF is read. */
function Results({ photo }: { photo?: File }) {
  const extract = useStoryMutation(storyExifMutation, photo);
  return (
    <ResultsColumn
      extract={extract}
      sanitized={storySanitized}
      identity={{ file: "DSCF1234.jpg", gpsPosition: null, createDate: null }}
      details={NO_DETAILS}
      onDetailsChange={fn()}
      groups={{ albums: [], tags: [], genres: [] }}
      onGroupsChange={fn()}
      rules={NO_FIELD_RULES}
      onLensChange={fn()}
      saved={false}
    />
  );
}

const meta = {
  component: Results,
  loaders: [async () => ({ photo: await storyImageFile() })],
  render: (args, { loaded }) => <Results {...args} photo={loaded.photo as File} />,
} satisfies Meta<typeof Results>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A new photo's fields. */
export const Default: Story = {};
