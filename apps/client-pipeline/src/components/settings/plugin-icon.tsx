import { PuzzleIcon } from "lucide-react";
import { DynamicIcon, type IconName, iconNames } from "lucide-react/dynamic";

/** Whether name is a Lucide icon's kebab-case name, such as "book-open". */
function isIconName(name: string): name is IconName {
  return (iconNames as string[]).includes(name);
}

/**
 * A plugin's icon on its Plugins tile: the Lucide icon its Go part names (`Plugin.Icon`), loaded
 * the first time it's shown, or a puzzle piece when it names none Lucide has.
 */
export function PluginIcon({ name, className }: { name: string; className?: string }) {
  if (!isIconName(name)) return <PuzzleIcon aria-hidden className={className} />;
  return (
    <DynamicIcon
      name={name}
      aria-hidden
      className={className}
      fallback={() => <span className={className} />}
    />
  );
}
