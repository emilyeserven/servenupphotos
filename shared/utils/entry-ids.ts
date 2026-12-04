/**
 * name as an album, tag or genre ID, matching the backend's rule of lowercase letters and numbers with
 * single dashes between words: accents dropped, and runs of anything else turned into one dash.
 * Empty when the name has no letter or number from a to z or 0 to 9.
 */
export function groupId(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100)
    .replace(/-+$/, "");
}

/**
 * name as an ID, the same way album and tag IDs are made; for names with no letter or number from a
 * to z or 0 to 9, such as 東京, its UTF-8 bytes in hex, so every name has one.
 */
export function entryId(name: string): string {
  const id = groupId(name);
  if (id || !name.trim()) return id;
  const bytes = new TextEncoder().encode(name.trim().normalize("NFC"));
  return Array.from(bytes.slice(0, 40), (b) => b.toString(16).padStart(2, "0")).join("");
}
