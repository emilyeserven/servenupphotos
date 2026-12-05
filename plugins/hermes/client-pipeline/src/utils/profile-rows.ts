/** A saved Hermes profile as Settings shows it: its name, and whether its key is saved. */
export interface StoredProfile {
  name: string;
  key: { set: boolean; last4?: string };
}

/** One row of Settings' profile list while it's being edited. */
export interface ProfileRow {
  /** Tells rows apart while names are typed. */
  id: number;
  name: string;
  /** The key typed in; "" keeps the saved one. */
  key: string;
  /** The key saved for the name the row had when it was read, if any. */
  saved?: StoredProfile["key"];
}

/** The rows for the saved profiles. */
export function rowsOf(stored: StoredProfile[]): ProfileRow[] {
  return stored.map((p, i) => ({ id: i, name: p.name, key: "", saved: p.key }));
}

/** The body of `PUT /api/hermes/profiles` for the rows: an empty key keeps the saved one. */
export function profilesBody(rows: ProfileRow[]) {
  return {
    profiles: rows
      .filter((r) => r.name.trim() !== "")
      .map((r) =>
        r.key.trim() === "" ? { name: r.name.trim() } : { name: r.name.trim(), key: r.key },
      ),
  };
}

/** The key field's placeholder: the saved key's last four characters, or where to find one. */
export function keyPlaceholder(row: ProfileRow): string {
  if (!row.saved?.set) return `API_SERVER_KEY from ~/.hermes/profiles/${row.name || "<name>"}/.env`;
  return row.saved.last4 ? `Saved (…${row.saved.last4})` : "Saved";
}
