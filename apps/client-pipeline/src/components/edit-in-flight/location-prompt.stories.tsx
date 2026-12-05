import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { useLocationPrompt } from "#components/edit-in-flight/location-prompt";
import { NO_DETAILS } from "#components/photo-details";
import { storyEditable } from "#utils/story-edit";

/** The location prompt's button and, once it's copied, its answer field. */
function Prompt() {
  const prompt = useLocationPrompt({
    imageUrl: storyEditable.image.url,
    details: NO_DETAILS,
    exif: {
      city: "Kyoto",
      state: null,
      country: "Japan",
      gpsPosition: "35.0036, 135.7786",
      createDate: null,
    },
    onChange: fn(),
    disabled: false,
  });
  return (
    <div className="flex flex-col gap-2">
      {prompt.button}
      {prompt.answer}
    </div>
  );
}

const meta = { component: Prompt } satisfies Meta<typeof Prompt>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Asking an LLM where a photo was taken. */
export const Default: Story = {};
