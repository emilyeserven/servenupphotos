import { useNavigate, useSearch } from "@tanstack/react-router";
import {
  BracesIcon,
  CameraIcon,
  FileTextIcon,
  ImageIcon,
  type LucideIcon,
  MapPinIcon,
  Share2Icon,
  TagsIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import {
  describingChanged,
  type EditedFields,
  locationChanged,
} from "#components/edit-in-flight/photo-json";
import type { Edit } from "#components/edit-in-flight/use-edit";
import { usePluginManifests } from "#hooks/use-plugin-manifests";
import type { PhotoSectionProps } from "#utils/plugin-manifest";
import { cn } from "#utils/utils";

/**
 * The Photo page's own sections, in the order the subnavigation lists them. The switched-on plugins'
 * sections come after Image.
 */
const PHOTO_SECTIONS = [
  "details",
  "location",
  "groups",
  "image",
  "camera",
  "sharing",
  "json",
] as const;

/** One of the Photo page's own sections. */
type HostSection = (typeof PHOTO_SECTIONS)[number];

/**
 * One of the Photo page's sections, kept in the URL as `?section=`: one of its own, or a plugin's
 * section by its ID.
 */
export type PhotoSection = string;

/** A section's ID: lowercase letters, digits and dashes, as plugin IDs are written. */
const SECTION_ID = /^[a-z0-9-]+$/;

interface SectionInfo {
  label: string;
  icon: LucideIcon;
  /** The edited fields saved from this section, which mark it as having unsaved changes. */
  fields: (keyof EditedFields)[];
}

const SECTIONS: Record<HostSection, SectionInfo> = {
  // The details are split between Details and Location by unsavedSections.
  details: { label: "Details", icon: FileTextIcon, fields: ["reEdit", "lowerTier"] },
  location: { label: "Location", icon: MapPinIcon, fields: [] },
  groups: { label: "Albums & tags", icon: TagsIcon, fields: ["groups"] },
  image: { label: "Image", icon: ImageIcon, fields: [] },
  camera: { label: "Camera & lens", icon: CameraIcon, fields: ["overrides"] },
  sharing: { label: "Posts & related", icon: Share2Icon, fields: ["socialPosts"] },
  json: { label: "JSON", icon: BracesIcon, fields: [] },
};

/**
 * The Photo page's `?section=`, when it can name a section; Details shows without it. A plugin's
 * section is only known once its code loads, so any section ID is kept, and one that names no
 * section shows Details.
 */
export function photoSectionSearch(search: Record<string, unknown>): { section?: PhotoSection } {
  const section = search.section;
  if (typeof section !== "string" || !SECTION_ID.test(section)) return {};
  return section !== "details" ? { section } : {};
}

/** The section the Photo page shows, and a way to switch it that keeps the rest of the URL. */
function usePhotoSection(ids: string[]): [PhotoSection, (section: PhotoSection) => void] {
  const search = useSearch({ strict: false }) as Record<string, unknown>;
  const navigate = useNavigate();
  const named = photoSectionSearch(search).section ?? "details";
  const current = ids.includes(named) ? named : "details";
  const show = (section: PhotoSection) =>
    void navigate({
      to: ".",
      search: (prev: Record<string, unknown>) => ({
        ...prev,
        section: section === "details" ? undefined : section,
      }),
      replace: true,
    });
  return [current, show];
}

/** Which of Details and Location have changed details, which both sections edit. */
function detailsSections({ savedData, details }: Edit): HostSection[] {
  const changed = {
    details: describingChanged(savedData, details),
    location: locationChanged(savedData, details),
  };
  return (["details", "location"] as const).filter((name) => changed[name]);
}

/** The sections with changes that Save changes would write. */
function unsavedSections(edit: Edit): Set<PhotoSection> {
  const unsaved = new Set<PhotoSection>(
    PHOTO_SECTIONS.filter((name) =>
      SECTIONS[name].fields.some((field) => edit.changedFields.includes(field)),
    ),
  );
  for (const name of detailsSections(edit)) unsaved.add(name);
  if (edit.cropMoved) unsaved.add("image");
  if (edit.next) unsaved.add("json");
  return unsaved;
}

/** One section as the subnavigation lists it, with its cards. */
interface ShownSection {
  id: PhotoSection;
  label: string;
  icon: LucideIcon;
  content: ReactNode;
}

/** The Photo page's own sections, with the switched-on plugins' sections after Image. */
function useShownSections(
  children: Record<HostSection, ReactNode>,
  props: PhotoSectionProps,
): ShownSection[] {
  const { manifests } = usePluginManifests();
  const plugins = manifests.flatMap((manifest) =>
    (manifest.photoSections ?? []).map(({ id, label, icon, component: Section }) => ({
      id,
      label,
      icon,
      content: <Section {...props} />,
    })),
  );
  return PHOTO_SECTIONS.flatMap((name) => {
    const own = { id: name, ...SECTIONS[name], content: children[name] };
    return name === "image" ? [own, ...plugins] : [own];
  });
}

interface PhotoSectionsProps {
  edit: Edit;
  /** What the plugins' sections are passed. */
  plugin: PhotoSectionProps;
  /** The cards of each of the page's own sections. */
  children: Record<HostSection, ReactNode>;
}

/**
 * The Photo page's cards grouped into sections, with a subnavigation to switch between them: a
 * column on the left on a wide window, wrapping rows along the top on a narrow one. Every section stays
 * mounted, hidden when it isn't shown, so switching keeps anything typed or drawn but not saved.
 */
export function PhotoSections({ edit, plugin, children }: PhotoSectionsProps) {
  const sections = useShownSections(children, plugin);
  const [current, show] = usePhotoSection(sections.map((section) => section.id));
  const unsaved = unsavedSections(edit);
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[12rem_minmax(0,1fr)]">
      <SectionNav sections={sections} current={current} unsaved={unsaved} onShow={show} />
      {sections.map(({ id, content }) => (
        <section
          key={id}
          id={`photo-section-${id}`}
          role="tabpanel"
          aria-labelledby={`photo-tab-${id}`}
          hidden={id !== current}
          className="flex min-w-0 flex-col gap-6 lg:col-start-2 lg:row-start-1"
        >
          {content}
        </section>
      ))}
    </div>
  );
}

interface SectionNavProps {
  sections: ShownSection[];
  current: PhotoSection;
  unsaved: Set<PhotoSection>;
  onShow: (section: PhotoSection) => void;
}

/** The list of sections, each with a dot while it has unsaved changes. */
function SectionNav({ sections, current, unsaved, onShow }: SectionNavProps) {
  return (
    <nav aria-label="Photo sections" className="lg:sticky lg:top-6">
      <div role="tablist" className="flex flex-wrap gap-1 lg:flex-col">
        {sections.map((section) => (
          <SectionTab
            key={section.id}
            section={section}
            active={section.id === current}
            unsaved={unsaved.has(section.id)}
            onShow={() => onShow(section.id)}
          />
        ))}
      </div>
    </nav>
  );
}

interface SectionTabProps {
  section: ShownSection;
  active: boolean;
  unsaved: boolean;
  onShow: () => void;
}

function SectionTab({ section, active, unsaved, onShow }: SectionTabProps) {
  const { id: name, label, icon: Icon } = section;
  return (
    <button
      type="button"
      role="tab"
      id={`photo-tab-${name}`}
      aria-selected={active}
      aria-controls={`photo-section-${name}`}
      onClick={onShow}
      className={cn(
        "flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-left text-sm whitespace-nowrap transition-colors",
        active
          ? "bg-secondary text-secondary-foreground font-medium"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      <Icon className="size-4 shrink-0" />
      <span className="flex-1">{label}</span>
      {unsaved && (
        <span className="bg-primary size-2 shrink-0 rounded-full" title="Unsaved changes">
          <span className="sr-only">Unsaved changes</span>
        </span>
      )}
    </button>
  );
}
