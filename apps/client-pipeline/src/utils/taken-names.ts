/**
 * A name a plugin keeps that no new tag, album or genre can have, such as a metadata group's: the
 * prompts list it as taken, and a pasted tag with it is skipped.
 */
export interface TakenName {
  name: string;
  /** What the name is, as the tag prompt lists it after the name, such as "focal length". */
  label: string;
  /** Why a pasted tag with the name is skipped, such as "a metadata group has that name". */
  reason: string;
}
