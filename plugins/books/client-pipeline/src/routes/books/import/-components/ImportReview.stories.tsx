import type { Meta, StoryObj } from "@storybook/react-vite";
import { StoryBook } from "#routes/books/$id/-utils/story-book";
import { ImportReview } from "#routes/books/import/-components/ImportReview";

/** The review of a book read with one page. */
function Review() {
  return (
    <StoryBook>
      {(b) => (
        <ImportReview
          read={{
            name: "Serven Up Photos, Vol. 4",
            description: "Last year's book.",
            pages: [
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
            ],
            missing: [],
            unknown: [],
          }}
          data={b.data}
          photos={b.photos}
        />
      )}
    </StoryBook>
  );
}

const meta = { component: Review } satisfies Meta<typeof Review>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The book read from the answer, ready to make. */
export const Default: Story = {};
