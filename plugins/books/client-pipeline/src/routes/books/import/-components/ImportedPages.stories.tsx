import type { Meta, StoryObj } from "@storybook/react-vite";
import { StoryBook } from "#routes/books/$id/-utils/StoryBook";
import { ImportedPages } from "#routes/books/import/-components/ImportedPages";

/** Two pages read from a book, matched to the first photo files. */
function Pages() {
  return (
    <StoryBook>
      {(b) => {
        const paths = b.photos.map((p) => p.path);
        return (
          <ImportedPages
            pages={[
              {
                printed: 1,
                layout: "full",
                title: "Kyoto",
                slots: [
                  {
                    photo: paths[0] ?? "",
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
                    photo: paths[1] ?? "",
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
        );
      }}
    </StoryBook>
  );
}

const meta = { component: Pages } satisfies Meta<typeof Pages>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The pages read from the book, each photo matched or noted. */
export const Default: Story = {};
