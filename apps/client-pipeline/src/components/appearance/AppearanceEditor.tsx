import { FontPicker } from "#components/appearance/FontPicker";
import { LookPreview } from "#components/appearance/LookPreview";
import { ModeColorFields } from "#components/appearance/ModeColorFields";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "#components/ui/accordion";
import { Button } from "#components/ui/button";
import { Segmented } from "@servenup/shared/components/Segmented";
import {
  type Appearance,
  type Mode,
  PRESETS,
  RADII,
  type RadiusId,
  sameAppearance,
} from "@servenup/shared/utils/appearance";

/** The corner sizes as the choices of their buttons, in the list's order. */
const RADIUS_OPTIONS = (Object.keys(RADII) as RadiusId[]).map((value) => ({
  value,
  label: RADII[value].label,
}));

/** Each side of a look with its heading, light first. */
const SIDES: { mode: Mode; title: string }[] = [
  { mode: "light", title: "Colors (Light)" },
  { mode: "dark", title: "Colors (Dark)" },
];

/** The presets as buttons; the one the look matches is marked as chosen. */
function PresetButtons({ look, onPick }: { look: Appearance; onPick: (look: Appearance) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {PRESETS.map(({ name, appearance }) => (
        <Button
          key={name}
          type="button"
          variant={sameAppearance(look, appearance) ? "default" : "outline"}
          aria-pressed={sameAppearance(look, appearance)}
          onClick={() => onPick(appearance)}
        >
          <span
            aria-hidden
            className="size-3 rounded-full border"
            style={{ background: appearance.light.accent }}
          />
          {name}
        </Button>
      ))}
    </div>
  );
}

/** The look with a preset's fonts, corners and colors, keeping everything else it has. */
function withPreset(look: Appearance, preset: Appearance): Appearance {
  const { font, headingFont, googleFonts, radius, light, dark } = preset;
  return { ...look, font, headingFont, googleFonts, radius, light, dark };
}

/** The settings of a look, one accordion section each: presets, fonts, corners and each side's colors. */
function LookSettings({
  look,
  onChange: update,
}: {
  look: Appearance;
  onChange: (look: Appearance) => void;
}) {
  return (
    <Accordion type="multiple" defaultValue={["presets"]} className="min-w-0 flex-1">
      <AccordionItem value="presets">
        <AccordionTrigger>Presets</AccordionTrigger>
        <AccordionContent>
          <PresetButtons look={look} onPick={(preset) => update(withPreset(look, preset))} />
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="fonts">
        <AccordionTrigger>Fonts</AccordionTrigger>
        <AccordionContent className="flex flex-col gap-4">
          <FontPicker part="heading" look={look} onChange={update} />
          <FontPicker part="body" look={look} onChange={update} />
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="corners">
        <AccordionTrigger>Corners</AccordionTrigger>
        <AccordionContent className="flex">
          <Segmented
            label="How round the portfolio's corners are"
            options={RADIUS_OPTIONS}
            value={look.radius}
            onChange={(radius) => update({ ...look, radius })}
          />
        </AccordionContent>
      </AccordionItem>
      {SIDES.map(({ mode, title }) => (
        <AccordionItem key={mode} value={mode}>
          <AccordionTrigger>{title}</AccordionTrigger>
          <AccordionContent>
            <ModeColorFields
              mode={mode}
              colors={look[mode]}
              onChange={(colors) => update({ ...look, [mode]: colors })}
            />
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

/**
 * The portfolio's colors, fonts and corners being picked: the settings in accordion sections on
 * the left, and on the right a preview of the look in light and in dark, which stays in view while
 * the settings scroll. Each change is handed to onChange and shows in the previews at once.
 */
export function AppearanceEditor({
  look,
  onChange,
}: {
  look: Appearance;
  /** Called with the whole look when one of its parts changes. */
  onChange: (look: Appearance) => void;
}) {
  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
      <LookSettings look={look} onChange={onChange} />
      <div className="flex min-w-0 flex-1 flex-col gap-3 lg:sticky lg:top-4">
        {SIDES.map(({ mode }) => (
          <LookPreview key={mode} look={look} mode={mode} />
        ))}
      </div>
    </div>
  );
}
