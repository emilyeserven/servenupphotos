import { useQueryClient } from "@tanstack/react-query";
import { FolderDownIcon } from "lucide-react";
import { useState } from "react";
import { ErrorNote } from "@/components/error-note";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { driveImportSummary, skippedSummary } from "@/lib/drive-import";
import { driveImportRunning, useDriveImportStore } from "@/stores/drive-import";

/**
 * Bulk Upload's From Google Drive: paste the link of a Drive folder or photo shared as "Anyone with
 * the link", and its JPEGs are downloaded through the pipeline into the upload queue, as if they'd
 * been dropped on the page.
 */
export function DriveImport({ disabled = false }: { disabled?: boolean }) {
  const queryClient = useQueryClient();
  const [link, setLink] = useState("");
  const start = useDriveImportStore((state) => state.start);
  const running = useDriveImportStore(driveImportRunning);
  const off = disabled || running;

  return (
    <form
      aria-label="From Google Drive"
      className="flex flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (link.trim()) void start(link.trim(), queryClient);
      }}
    >
      <label htmlFor="drive-link" className="text-sm font-medium">
        From Google Drive
      </label>
      <div className="flex gap-2">
        <Input
          id="drive-link"
          type="url"
          placeholder="https://drive.google.com/drive/folders/…"
          value={link}
          onChange={(event) => setLink(event.target.value)}
          disabled={off}
        />
        <Button type="submit" disabled={off || !link.trim()}>
          <FolderDownIcon aria-hidden />
          Download
        </Button>
      </div>
      <p className="text-muted-foreground text-xs">
        A folder or photo shared as &ldquo;Anyone with the link&rdquo;. Every JPEG directly in the
        folder is downloaded and added to the queue; folders inside it aren&rsquo;t.
      </p>
      <DriveImportStatus />
    </form>
  );
}

/** How the Google Drive import is going: its progress, what was left out and what failed. */
function DriveImportStatus() {
  const state = useDriveImportStore();
  const summary = driveImportSummary(state);
  const skipped = skippedSummary(state.skipped);
  return (
    <>
      <ErrorNote error={state.error} />
      {summary && (
        <p role="status" className="text-sm">
          {summary}
        </p>
      )}
      {skipped && <p className="text-muted-foreground text-xs">{skipped}</p>}
      {state.failures.map(({ file, error }) => (
        <ErrorNote key={file.id} lead={`${file.name}:`} error={error} className="text-xs" />
      ))}
    </>
  );
}
