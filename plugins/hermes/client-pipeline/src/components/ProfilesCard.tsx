import { useMutation, useQueryClient } from "@tanstack/react-query";
import { PlusIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { hermesSettingsQuery, saveHermesProfiles } from "#queries/hermes";
import {
  type ProfileRow,
  type StoredProfile,
  keyPlaceholder,
  profilesBody,
  rowsOf,
} from "#utils/profile-rows";
import { ErrorNote } from "@servenup/client-pipeline/src/components/error-note";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@servenup/client-pipeline/src/components/ui/card";
import { Input } from "@servenup/client-pipeline/src/components/ui/input";

/**
 * The Hermes profiles (Bots in Hermes Desktop) the picker beside Send to Hermes offers, each with
 * its own API key, since Hermes refuses the default key on a named profile.
 */
export function ProfilesCard({ stored }: { stored: StoredProfile[] }) {
  const queryClient = useQueryClient();
  const [rows, setRows] = useState(() => rowsOf(stored));
  const save = useMutation({
    mutationFn: () => saveHermesProfiles(profilesBody(rows)),
    onSuccess: async (saved) => {
      queryClient.setQueryData(hermesSettingsQuery.queryKey, saved);
      setRows(rowsOf(saved.profiles));
      await queryClient.invalidateQueries({ queryKey: ["hermes", "models"] });
    },
  });
  const edit = (id: number, change: Partial<ProfileRow>) =>
    setRows((list) => list.map((r) => (r.id === id ? { ...r, ...change } : r)));
  return (
    <Card>
      <CardHeader>
        <CardTitle>Profiles</CardTitle>
        <CardDescription>
          <ProfilesHelp />
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {rows.map((row) => (
          <ProfileRowFields
            key={row.id}
            row={row}
            onEdit={(change) => edit(row.id, change)}
            onRemove={() => setRows((list) => list.filter((r) => r.id !== row.id))}
          />
        ))}
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setRows((list) => [...list, { id: Date.now(), name: "", key: "" }])}
          >
            <PlusIcon />
            Add profile
          </Button>
          <Button type="button" disabled={save.isPending} onClick={() => save.mutate()}>
            Save profiles
          </Button>
        </div>
        <ErrorNote error={save.error} />
        {save.isSuccess && <p className="text-muted-foreground text-sm">Saved.</p>}
      </CardContent>
    </Card>
  );
}

/** What a profile is and what Hermes needs to serve one to the pipeline. */
function ProfilesHelp() {
  return (
    <>
      Other Hermes profiles to send to, such as a Bot made in Hermes Desktop. Hermes serves them on
      the same address when <code>gateway.multiplex_profiles: true</code> is in{" "}
      <code>~/.hermes/config.yaml</code>, and each needs its own <code>API_SERVER_KEY</code> in{" "}
      <code>~/.hermes/profiles/&lt;name&gt;/.env</code>.
    </>
  );
}

interface ProfileRowFieldsProps {
  row: ProfileRow;
  onEdit: (change: Partial<ProfileRow>) => void;
  onRemove: () => void;
}

/** One profile's name and API key, with Remove. */
function ProfileRowFields({ row, onEdit, onRemove }: ProfileRowFieldsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Input
        aria-label="Profile name"
        className="w-48"
        placeholder="photo-editor"
        value={row.name}
        onChange={(event) => onEdit({ name: event.target.value })}
      />
      <Input
        aria-label="Profile API key"
        type="password"
        autoComplete="off"
        className="min-w-0 flex-1"
        placeholder={keyPlaceholder(row)}
        value={row.key}
        onChange={(event) => onEdit({ key: event.target.value })}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Remove profile"
        onClick={onRemove}
      >
        <Trash2Icon />
      </Button>
    </div>
  );
}
