import { FontPicker } from "#components/appearance/FontPicker";
import { LookPreview } from "#components/appearance/LookPreview";
import { ModeColorFields } from "#components/appearance/ModeColorFields";
import { SectionTitle } from "#components/section-title";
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
  { mode: "light", title: "Light colors" },
  { mode: "dark", title: "Dark colors" },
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

/** The Fonts section: a font picker for the headers and one for the body. */
function FontPickers({
  look,
  onChange,
}: {
  look: Appearance;
  onChange: (look: Appearance) => void;
}) {
  return (
    <section className="flex flex-col gap-3">
      <SectionTitle>Fonts</SectionTitle>
      <div className="flex flex-wrap gap-x-10 gap-y-4">
        <FontPicker part="heading" look={look} onChange={onChange} />
        <FontPicker part="body" look={look} onChange={onChange} />
      </div>
    </section>
  );
}

/** The look with a preset's fonts, corners and colors, keeping everything else it has. */
function withPreset(look: Appearance, preset: Appearance): Appearance {
  const { font, headingFont, googleFonts, radius, light, dark } = preset;
  return { ...look, font, headingFont, googleFonts, radius, light, dark };
}

/**
 * The portfolio's colors, font and corners being picked: presets, font, corners and each side's
 * colors beside a preview of that side. Each change is handed to onChange and shows in the
 * previews at once.
 */
export function AppearanceEditor({
  look,
  onChange: update,
}: {
  look: Appearance;
  /** Called with the whole look when one of its parts changes. */
  onChange: (look: Appearance) => void;
}) {
  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-2">
        <SectionTitle>Start from</SectionTitle>
        <PresetButtons look={look} onPick={(preset) => update(withPreset(look, preset))} />
      </section>
      <FontPickers look={look} onChange={update} />
      <div className="flex flex-wrap gap-6">
        <section className="flex flex-col items-start gap-2">
          <SectionTitle>Corners</SectionTitle>
          <Segmented
            label="How round the portfolio's corners are"
            options={RADIUS_OPTIONS}
            value={look.radius}
            onChange={(radius) => update({ ...look, radius })}
          />
        </section>
      </div>
      {SIDES.map(({ mode, title }) => (
        <section key={mode} className="flex flex-col gap-3">
          <SectionTitle>{title}</SectionTitle>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
            <ModeColorFields
              mode={mode}
              colors={look[mode]}
              onChange={(colors) => update({ ...look, [mode]: colors })}
            />
            <LookPreview look={look} mode={mode} />
          </div>
        </section>
      ))}
    </div>
  );
}
