import { ExternalLinkIcon } from "lucide-react";
import { useState } from "react";
import { driveLinkProblem, withDriveLink } from "#routes/books/$id/-utils/photo-book-drive";
import type { PhotoBook } from "@servenup/books-shared/src/utils/photo-book";
import { ErrorNote } from "@servenup/client-pipeline/src/components/error-note";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import { Input } from "@servenup/client-pipeline/src/components/ui/input";

/**
 * **Google Drive link** on a book's Info tab: where the finished book downloads from, such as its
 * PDFs in a shared Drive folder. It's saved when the box loses focus or Enter is pressed, and only
 * once it's a Google Drive link, so a half-typed one never fails a save.
 */
export function DriveLinkField(props: { book: PhotoBook; onChange: (book: PhotoBook) => void }) {
  const { book, onChange } = props;
  const saved = book.driveLink ?? "";
  const [draft, setDraft] = useState(saved);
  const problem = driveLinkProblem(draft);
  const save = () => {
    if (!problem && draft.trim() !== saved) onChange(withDriveLink(book, draft));
  };

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="book-drive-link" className="text-sm font-medium">
        Google Drive link
      </label>
      <div className="flex gap-2">
        <Input
          id="book-drive-link"
          type="url"
          placeholder="https://drive.google.com/drive/folders/…"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={save}
          onKeyDown={(event) => {
            if (event.key === "Enter") save();
          }}
          aria-invalid={problem !== ""}
          aria-describedby={problem ? "book-drive-link-problem" : undefined}
        />
        {saved && (
          <Button variant="outline" asChild>
            <a href={saved} target="_blank" rel="noreferrer">
              <ExternalLinkIcon aria-hidden />
              Open
            </a>
          </Button>
        )}
      </div>
      <ErrorNote id="book-drive-link-problem" error={problem} className="text-xs" />
      <p className="text-muted-foreground text-xs">
        Where the finished book downloads from, such as its PDFs in a Drive folder shared with
        &ldquo;Anyone with the link&rdquo;. The Photo Books list links to it. Empty the box to take
        it off.
      </p>
    </div>
  );
}
