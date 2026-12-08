import { useId } from "react";
import { HomepagePreview } from "#components/HomepagePreview";
import { LogoUpload } from "#components/LogoUpload";
import {
  ALIGNS,
  type Appearance,
  type HomepageLook,
  MAX_SITE_NAME,
  PHOTO_NAME_PLACES,
  TILES_PLACES,
} from "@servenup/appearance-shared/src/utils/appearance";
import { layoutOf, withLayout, withSiteName } from "@servenup/appearance-shared/src/utils/homepage";
import { FieldLabel } from "@servenup/client-pipeline/src/components/field-label";
import { SectionTitle } from "@servenup/client-pipeline/src/components/section-title";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@servenup/client-pipeline/src/components/ui/card";
import { Input } from "@servenup/client-pipeline/src/components/ui/input";
import { Segmented } from "@servenup/shared/components/Segmented";

/** A list of choices by ID, as the buttons of a Segmented, in the list's order. */
function optionsOf<T extends string>(choices: Record<T, string>): { value: T; label: string }[] {
  return (Object.keys(choices) as T[]).map((value) => ({ value, label: choices[value] }));
}

const ALIGN_OPTIONS = optionsOf(ALIGNS);
const TILES_OPTIONS = optionsOf(TILES_PLACES);
const PHOTO_NAME_OPTIONS = optionsOf(PHOTO_NAME_PLACES);

interface LookProps {
  look: Appearance;
  /** Called with the whole look when one of its parts changes. */
  onChange: (look: Appearance) => void;
}

/** The site's name and its logo, which the homepage shows in the name's place. */
function NameFields({ look, onChange }: LookProps) {
  const id = useId();
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <FieldLabel
          htmlFor={id}
          help="The name on the homepage, in the link back to it on every page and in the browser tab, such as Atelier Nord. Left empty, the portfolio keeps its own."
        >
          Site name
        </FieldLabel>
        <Input
          id={id}
          value={look.siteName ?? ""}
          maxLength={MAX_SITE_NAME}
          placeholder="The portfolio's own name"
          onChange={(event) => onChange(withSiteName(look, event.target.value))}
        />
      </div>
      <LogoUpload logo={look.logo} onChange={(logo) => onChange({ ...look, logo })} />
    </div>
  );
}

/** Where the homepage's name, tiles and photo name go, each as a row of choices. */
function LayoutFields({ look, onChange }: LookProps) {
  const set = (part: HomepageLook) => onChange(withLayout(look, part));
  const layout = layoutOf(look);
  return (
    <div className="flex flex-col items-start gap-4">
      <section className="flex flex-col items-start gap-2">
        <SectionTitle>Name and tiles line up on the</SectionTitle>
        <Segmented
          label="The side the homepage's name and tiles line up on"
          options={ALIGN_OPTIONS}
          value={layout.align}
          onChange={(align) => set({ align })}
        />
      </section>
      <section className="flex flex-col items-start gap-2">
        <SectionTitle>Feature tiles</SectionTitle>
        <Segmented
          label="Where the homepage's feature tiles go"
          options={TILES_OPTIONS}
          value={layout.tiles}
          onChange={(tiles) => set({ tiles })}
        />
      </section>
      <section className="flex flex-col items-start gap-2">
        <SectionTitle>Photo name</SectionTitle>
        <Segmented
          label="Where the showing photo's name goes on the homepage"
          options={PHOTO_NAME_OPTIONS}
          value={layout.photoName}
          onChange={(photoName) => set({ photoName })}
        />
      </section>
    </div>
  );
}

/**
 * The Homepage card of Settings → Appearance: the site's name or a logo in its place, the side
 * the name and tiles line up on, where the tiles go, and where the showing photo's name goes or
 * whether it shows at all, beside a sketch of the homepage laid out that way.
 */
export function HomepageCard({ look, onChange }: LookProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Homepage</CardTitle>
        <CardDescription>
          The site's name, and how the portfolio's homepage is laid out over its photos. The name
          also shows in the link back to the homepage on every page.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="flex w-full flex-col gap-6 lg:w-[30rem] lg:shrink-0">
          <NameFields look={look} onChange={onChange} />
          <LayoutFields look={look} onChange={onChange} />
        </div>
        <HomepagePreview look={look} />
      </CardContent>
    </Card>
  );
}
