import { LookPreview } from "#components/LookPreview";
import { ModeColorFields } from "#components/ModeColorFields";
import { saveAppearanceMutation } from "#queries/appearance";
import {
  type Appearance,
  FONTS,
  type FontId,
  type Mode,
  PRESETS,
  RADII,
  type RadiusId,
  sameAppearance,
} from "@servenup/appearance-shared/src/utils/appearance";
import { SaveState } from "@servenup/client-pipeline/src/components/save-state";
import { SectionTitle } from "@servenup/client-pipeline/src/components/section-title";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import { useDelayedDraft } from "@servenup/client-pipeline/src/hooks/use-delayed-draft";
import { Segmented } from "@servenup/shared/components/Segmented";

/** The fonts and corner sizes as the choices of their buttons, in the lists' order. */
const FONT_OPTIONS = (Object.keys(FONTS) as FontId[]).map((value) => ({
  value,
  label: FONTS[value].label,
}));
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

/**
 * The portfolio's look being picked: presets, font, corners and each side's colors beside a
 * preview of that side. Each change shows in the previews at once and is saved as a change
 * waiting for Commit shortly after. saved is the look the next Commit has.
 */
export function AppearanceEditor({ saved }: { saved: Appearance }) {
  const { value: look, update, error, saving } = useDelayedDraft(saved, saveAppearanceMutation);
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <section className="flex flex-col gap-2">
          <SectionTitle>Start from</SectionTitle>
          <PresetButtons look={look} onPick={update} />
        </section>
        <SaveState saving={saving} error={error} />
      </div>
      <div className="flex flex-wrap gap-6">
        <section className="flex flex-col items-start gap-2">
          <SectionTitle>Font</SectionTitle>
          <Segmented
            label="The portfolio's font"
            options={FONT_OPTIONS}
            value={look.font}
            onChange={(font) => update({ ...look, font })}
          />
        </section>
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
