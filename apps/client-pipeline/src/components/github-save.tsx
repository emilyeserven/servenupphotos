import { useForm } from "@tanstack/react-form";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { NearDuplicatesNote } from "@/components/compare/near-duplicates-note";
import { ErrorNote } from "@/components/error-note";
import { QueryResult } from "@/components/query-result";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { WaitingForCommit } from "@/components/waiting-for-commit";
import { suggestedNameOf } from "@/queries/errors";
import type { SanitizedExif } from "@/queries/exif";
import { NO_GROUPS, type PhotoGroups } from "@/queries/organize";
import { type PublishResult, publishPhotoMutation } from "@/queries/photos";
import { type SettingsResponse, dataFolder, settingsQuery } from "@/queries/settings";
import { jsonFileName, jsonNameProblem } from "@/utils/file-name";
import { photoData } from "@/utils/photo-data";

type GitHubSettings = SettingsResponse["github"];

function jsonPath(folder: string, name: string): string {
  const file = `${name.trim().replace(/\.json$/, "")}.json`;
  return `${dataFolder(folder)}/photos/${file}`;
}

interface GitHubSaveCardProps {
  file: string;
  sanitized: SanitizedExif;
  /** The albums and tags to save the photo in; none unless given. */
  groups?: PhotoGroups;
  /** Called once the JSON file is saved. */
  onSaved?: () => void;
}

/**
 * Saves a photo's sanitized EXIF as JSON, waiting for Commit to send it to a pull request on the
 * GitHub repository from Settings.
 */
export function GitHubSaveCard({ file, sanitized, groups, onSaved }: GitHubSaveCardProps) {
  const settings = useQuery(settingsQuery);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add to Batch</CardTitle>
        <CardDescription>
          Adds the sanitized EXIF as one JSON file to the batch. It waits in the app until you
          Commit, which sends the whole batch to GitHub at once.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <QueryResult query={settings} pendingLabel="Reading settings…">
          {(data) =>
            data.github.repo && data.github.token.set ? (
              <GitHubSaveForm
                github={data.github}
                file={file}
                sanitized={sanitized}
                groups={groups}
                onSaved={onSaved}
              />
            ) : (
              <p className="text-muted-foreground text-sm">
                Set the GitHub repository and token in{" "}
                <Link to="/settings" className="text-foreground underline underline-offset-4">
                  Settings
                </Link>{" "}
                first.
              </p>
            )
          }
        </QueryResult>
      </CardContent>
    </Card>
  );
}

function GitHubSaveForm({
  github,
  file,
  sanitized,
  groups = NO_GROUPS,
  onSaved,
}: GitHubSaveCardProps & { github: GitHubSettings }) {
  const publish = useMutation({ ...publishPhotoMutation, onSuccess: () => onSaved?.() });
  const suggestedName = jsonFileName(sanitized.title, file);

  const form = useForm({
    defaultValues: { name: suggestedName },
    validators: { onSubmit: ({ value }) => jsonNameProblem(value.name) },
    onSubmit: async ({ value }) => {
      await publish
        .mutateAsync(photoData(value.name.trim(), file, sanitized, groups))
        .catch(() => {});
    },
  });

  // The name follows the title until it's typed in by hand.
  useEffect(() => {
    if (form.getFieldMeta("name")?.isDirty) return;
    form.setFieldValue("name", suggestedName, { dontUpdateMeta: true });
  }, [form, suggestedName]);

  if (publish.isSuccess) return <PublishSuccess result={publish.data} />;

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.Field name="name" validators={{ onChange: ({ value }) => jsonNameProblem(value) }}>
        {(field) => {
          const error = field.state.meta.errors[0];
          return (
            <div className="flex flex-col gap-2">
              <label htmlFor={field.name} className="text-sm font-medium">
                File name
              </label>
              <Input
                id={field.name}
                name={field.name}
                value={field.state.value}
                disabled={publish.isPending}
                aria-invalid={Boolean(error)}
                aria-describedby={`${field.name}-hint`}
                onBlur={field.handleBlur}
                onChange={(event) => {
                  publish.reset();
                  field.handleChange(event.target.value);
                }}
              />
              <p id={`${field.name}-hint`} className="text-muted-foreground text-sm">
                {error ? (
                  <ErrorNote error={error} />
                ) : (
                  <>
                    Saves <code>{jsonPath(github.folder, field.state.value)}</code> in {github.repo}
                    , waiting for Commit, which sends it in a pull request against{" "}
                    {github.branch.trim() || "the default branch"}.
                  </>
                )}
              </p>
            </div>
          );
        }}
      </form.Field>

      <ErrorNote error={publish.error} />
      <UseFreeName
        error={publish.error}
        onUse={(name) => {
          form.setFieldValue("name", name);
          void form.handleSubmit();
        }}
      />

      <form.Subscribe selector={(state) => state.canSubmit}>
        {(canSubmit) => (
          <Button type="submit" className="self-start" disabled={!canSubmit || publish.isPending}>
            {publish.isPending && <Spinner />}
            {publish.isPending ? "Adding…" : "Add to Batch"}
          </Button>
        )}
      </form.Subscribe>
    </form>
  );
}

/** When the name is taken, a button to save under the free name the backend offered instead. */
function UseFreeName({ error, onUse }: { error: Error | null; onUse: (name: string) => void }) {
  const suggested = suggestedNameOf(error);
  if (!suggested) return null;
  return (
    <Button type="button" variant="outline" className="self-start" onClick={() => onUse(suggested)}>
      Save as {suggested}.json
    </Button>
  );
}

/** Where a save put the photo's JSON, and where Commit will send it. */
export function PublishSuccess({ result }: { result: PublishResult }) {
  return (
    <div className="flex flex-col gap-2 text-sm">
      <p>
        Saved <code>{result.path}</code> in the batch.{" "}
        <WaitingForCommit pullRequestUrl={result.pullRequestUrl} />
      </p>
      <NearDuplicatesNote near={result.nearDuplicates} />
    </div>
  );
}
