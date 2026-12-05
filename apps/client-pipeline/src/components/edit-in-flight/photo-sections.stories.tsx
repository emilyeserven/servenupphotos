import type { Meta, StoryObj } from "@storybook/react-vite";
import { PhotoSections } from "#components/edit-in-flight/photo-sections";
import { storyEditable, useStoryEdit } from "#utils/story-edit";

/** The Photo page's sections, each a short note. */
function Sections() {
  const { edit } = useStoryEdit();
  const note = (name: string) => <p className="text-sm">The {name} section.</p>;
  return (
    <PhotoSections
      edit={edit}
      plugin={{ saved: storyEditable.data, unsaved: false, disabled: false }}
    >
      {{
        details: note("details"),
        location: note("location"),
        groups: note("groups"),
        image: note("image"),
        camera: note("camera"),
        sharing: note("sharing"),
        json: note("JSON"),
      }}
    </PhotoSections>
  );
}

const meta = {
  component: Sections,
  parameters: { route: { path: "/photo" } },
} satisfies Meta<typeof Sections>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Photo page's sections. */
export const Default: Story = {};
