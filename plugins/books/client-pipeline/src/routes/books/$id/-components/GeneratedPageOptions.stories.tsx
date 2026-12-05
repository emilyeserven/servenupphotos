import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import {
  Choices,
  GeneratedPageForm,
  GeneratedPageOptions,
  Stepper,
} from "#routes/books/$id/-components/GeneratedPageOptions";
import { StoryBook } from "#routes/books/$id/-utils/story-book";
import { isGeneratedPage } from "@servenup/books-shared/src/utils/photo-book-generated";

/** The options of the sample book's generated pages. */
function Options() {
  return (
    <StoryBook>
      {(b) => (
        <GeneratedPageOptions
          pages={b.book.pages}
          look={b.look}
          changes={{ onChange: fn(), onTitle: fn() }}
        />
      )}
    </StoryBook>
  );
}

const meta = { component: Options } satisfies Meta<typeof Options>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Every generated page's options. */
export const Default: Story = {};

/** One generated page's form. */
export const Form: Story = {
  render: () => (
    <StoryBook>
      {(b) => {
        const page = b.book.pages.find(isGeneratedPage);
        return page ? (
          <GeneratedPageForm
            page={page}
            look={b.look}
            changes={{ onChange: fn(), onTitle: fn() }}
          />
        ) : null;
      }}
    </StoryBook>
  ),
};

/** A row of choices. */
export const ChoiceRow: Story = {
  render: () => (
    <Choices
      label="Columns"
      choices={[
        { value: 2, name: "2" },
        { value: 3, name: "3" },
      ]}
      value={3}
      onPick={fn()}
    />
  ),
};

/** A number to step up or down. */
export const NumberStepper: Story = {
  render: () => (
    <Stepper
      label="Text size"
      value={85}
      shown="85%"
      range={{ min: 50, max: 150, step: 5 }}
      note="Of the book's usual size."
      onChange={fn()}
    />
  ),
};
