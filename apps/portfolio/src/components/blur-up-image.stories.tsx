import type { Meta, StoryObj } from "@storybook/react-vite";
import { BlurPlaceholder, FadeInImage } from "#components/blur-up-image";
import { storyPhoto } from "@servenup/shared/utils/story-photos";

const sources = Object.values(storyPhoto.image).filter((v): v is string => typeof v === "string");

const meta = {
  component: FadeInImage,
  args: { sources: sources.map((src) => ({ src })), alt: storyPhoto.alt },
  decorators: [
    (Story) => (
      <div className="relative h-80 w-[30rem]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FadeInImage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The photo fading in once it loads. */
export const Default: Story = {};

/** The blurred small version shown while the photo loads. */
export const Placeholder: Story = { render: () => <BlurPlaceholder sources={sources} /> };
