import { BookCheckField } from "#routes/books/$id/-components/BookCheckField";
import type { PhotoBook } from "@servenup/books-shared/src/utils/photo-book";

/**
 * **Caption titles** on a book's Info tab: whether its captions start with the photo's title in
 * bold. Off, each caption filled in from the template leaves its first line, the title, off and
 * draws the lines left alike, on the pages and in the PDF; a caption typed over is drawn as typed.
 */
export function CaptionTitlesField(props: {
  book: PhotoBook;
  onChange: (book: PhotoBook) => void;
}) {
  const { book, onChange } = props;
  return (
    <BookCheckField
      legend="Caption titles"
      label="Start captions with the photo's title"
      checked={book.noCaptionTitles !== true}
      onChange={(checked) => {
        const { noCaptionTitles: _off, ...rest } = book;
        onChange(checked ? rest : { ...book, noCaptionTitles: true });
      }}
    >
      Off, captions leave their first line, the title, out and draw every line alike, with none of
      them bold. To leave out one photo&apos;s title, hide its first line under{" "}
      <strong>Hide places</strong> on its page. A caption typed over has no title when its first
      line is blank.
    </BookCheckField>
  );
}
