import type { Meta, StoryObj } from "@storybook/react-vite";
import { CardTitleWithHint, Hint, LabeledHint } from "#components/field-hint";

const meta = {
  component: CardTitleWithHint,
  args: { title: "Image names", description: "Names each titled photo's image after its title." },
} satisfies Meta<typeof CardTitleWithHint>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A card title with its (?) hint. */
export const Title: Story = {};

/** A field's label with its hint. */
export const Labeled: Story = {
  render: () => (
    <LabeledHint id="story-title" label="Title" hint="Shown under the photo on the portfolio.">
      <input id="story-title" className="rounded-md border px-2 py-1 text-sm" />
    </LabeledHint>
  ),
};

/** A hint on its own. */
export const Alone: Story = {
  render: () => <Hint label="About the title">Shown under the photo.</Hint>,
};
