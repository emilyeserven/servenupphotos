/**
 * A chat message asking Hermes to save the skill itself, with its `skill_manage` tool, for pasting
 * into a Hermes chat (or a Bot's chat) instead of saving the file by hand.
 */
export function skillMessage(name: string, content: string): string {
  return `Save the skill below as a new skill called "${name}", exactly as written, with skill_manage. Reply with only "Saved" when it's done.\n\n${content}`;
}
