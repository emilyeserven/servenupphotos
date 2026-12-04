import type { PresetSize } from "#utils/print-quality";

/** A new, empty print size for Printing's Settings page to fill in. */
export const BLANK_PRESET: PresetSize = { label: "", width: 0, height: 0, unit: "in" };

/**
 * What's wrong with the print sizes before they can be saved, in a sentence, or undefined when
 * they're fine: each needs a name of its own and a width and height above 0. The backend checks
 * the same.
 */
export function presetsProblem(presets: readonly PresetSize[]): string | undefined {
  const names = new Set<string>();
  for (const [i, p] of presets.entries()) {
    const name = p.label.trim();
    if (!name) return `Print size ${i + 1} needs a name.`;
    if (names.has(name)) return `Two print sizes are called “${name}”; give each its own name.`;
    if (!(p.width > 0 && p.height > 0)) return `“${name}” needs a width and height above 0.`;
    names.add(name);
  }
  return undefined;
}
