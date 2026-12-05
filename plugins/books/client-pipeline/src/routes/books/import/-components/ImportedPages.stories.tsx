import type { Meta, StoryObj } from "@storybook/react-vite";
import { StoryBook } from "#routes/books/$id/-utils/story-book";
import { ImportedPages } from "#routes/books/import/-components/ImportedPages";

/** Two pages read from a book, matched to the first photo files. */
function Pages() {
  return (
    <StoryBook>
      {(b) => (
        <ImportedPages
          pages={[
            {
              printed: 1,
              layout: "full",
              title: "Kyoto",
              slots: [
                {
                  photo: b.photos[0]?.path ?? "",
                  caption: null,
                  printedTitle: "",
                  description: "",
                },
              ],
            },
            {
              printed: 2,
              layout: "pair-left",
              title: null,
              slots: [
                {
                  photo: b.photos[1]?.path ?? "",
                  caption: null,
                  printedTitle: "",
                  description: "",
                },
                {
                  photo: "",
                  caption: null,
                  printedTitle: "Lanterns",
                  description: "Red lanterns.",
                },
              ],
            },
          ]}
          photos={new Map(b.photos.map((p) => [p.path, p]))}
        />
      )}
    </StoryBook>
  );
}

const meta = { component: Pages } satisfies Meta<typeof Pages>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The pages read from the book, each photo matched or noted. */
export const Default: Story = {};
