import { Link, useNavigate } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { cn } from "#utils/utils";

/** The URL of a page with subpages picked from a side navigation: Update Data or Settings. */
export type SectionsRoute = "/update-data/$section" | "/settings/$section";

/** One subpage in a side navigation. */
export interface NavSection {
  /** The last part of its URL, such as `image-names` in `/update-data/image-names`. */
  slug: string;
  /** Its name in the side navigation. */
  title: string;
  /** The icon left of its name. */
  icon: LucideIcon;
  /** A small header shown above it, starting a group such as Plugins in Settings. */
  heading?: string;
  /**
   * True for a subpage that's an LLM feature, such as a tag tool that asks an LLM, which the lists
   * leave out while they're off (`withoutLlm`).
   */
  llm?: boolean;
}

interface SectionNavProps {
  /** The page's name, such as Update Data, which labels the navigation. */
  name: string;
  sections: readonly NavSection[];
  to: SectionsRoute;
  current: string | undefined;
}

/**
 * A side navigation of subpages, as on Update Data and Settings: one link per subpage, its icon left
 * of its name. On a phone it's a dropdown above the card instead, so the card keeps the whole width.
 */
export function SectionNav({ name, sections, to, current }: SectionNavProps) {
  return (
    <>
      <SectionSelect name={name} sections={sections} to={to} current={current} />
      <nav aria-label={name} className="hidden w-48 shrink-0 md:block">
        <ul className="sticky top-4 flex flex-col gap-0.5">
          {sections.map((section) => (
            <li key={section.slug}>
              {section.heading && <SectionHeading title={section.heading} />}
              <Link
                to={to}
                params={{ section: section.slug }}
                className={cn(
                  "flex items-center gap-2 rounded-md px-3 py-1.5 text-sm [&>svg]:size-4 [&>svg]:shrink-0",
                  section.slug === current
                    ? "bg-accent text-accent-foreground font-medium"
                    : "text-muted-foreground hover:bg-accent/50 hover:text-foreground",
                )}
              >
                <section.icon aria-hidden />
                <span>{section.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}

/** A header over a group of subpages, such as Plugins. */
function SectionHeading({ title }: { title: string }) {
  return (
    <p className="text-muted-foreground px-3 pt-4 pb-1 text-xs font-medium tracking-wide uppercase">
      {title}
    </p>
  );
}

/** The phone's dropdown of subpages, which opens the one picked. */
function SectionSelect({ name, sections, to, current }: SectionNavProps) {
  const navigate = useNavigate();
  return (
    <select
      aria-label={`${name} subpage`}
      className="border-input bg-background h-9 w-full rounded-md border px-3 text-sm md:hidden"
      value={current ?? ""}
      onChange={(e) => void navigate({ to, params: { section: e.target.value } })}
    >
      {sections.map((section) => (
        <option key={section.slug} value={section.slug}>
          {section.title}
        </option>
      ))}
    </select>
  );
}
