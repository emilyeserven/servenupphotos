/**
 * The path step places from current in paths, as the Gallery's and a compare group's full-size
 * views step through photos, going round from the last to the first and back,
 * or current itself when it isn't in paths.
 */
export function steppedPath(paths: string[], current: string, step: number): string {
  const index = paths.indexOf(current);
  if (index < 0 || paths.length === 0) return current;
  return paths[(index + step + paths.length) % paths.length] ?? current;
}
