import { useState } from "react";
import { GoogleFontField } from "#components/GoogleFontField";
import { LookPreview } from "#components/LookPreview";
import { ModeColorFields } from "#components/ModeColorFields";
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
import {
  type FontChoice,
  GOOGLE_CHOICE,
  fontChoice,
  withFontChoice,
  withGoogleFont,
} from "@servenup/appearance-shared/src/utils/google-fonts";
import { SectionTitle } from "@servenup/client-pipeline/src/components/section-title";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import { Segmented } from "@servenup/shared/components/Segmented";

/**
 * The fonts and corner sizes as the choices of their buttons, in the lists' order. The fonts end
 * with the choice of a font from Google Fonts.
 */
const FONT_OPTIONS: { value: FontChoice; label: string }[] = [
  ...(Object.keys(FONTS) as FontId[]).map((value) => ({ value, label: FONTS[value].label })),
  { value: GOOGLE_CHOICE, label: "Google Font" },
];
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
 * The two Google Font fields, shown once Google Font is chosen in the Fonts picker: one for all
 * text, one for titles and headings.
 */
function GoogleFontFields({
  look,
  onChange,
}: {
  look: Appearance;
  onChange: (look: Appearance) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-muted-foreground text-xs">
        Any font from{" "}
        <a
          href="https://fonts.google.com/"
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-4"
        >
          Google Fonts
        </a>
        , by its name. Visitors' browsers fetch it from Google.
      </p>
      <div className="flex flex-wrap gap-4">
        <GoogleFontField
          label="Font for text"
          help="A font from Google Fonts for all of the portfolio's text, such as Inter. The font chosen before Google Font shows until it loads."
          value={look.googleFonts?.body}
          onChange={(typed) => onChange(withGoogleFont(look, "body", typed))}
        />
        <GoogleFontField
          label="Font for headings"
          help="A font from Google Fonts for titles and headings only, such as Playfair Display. Leave it empty for headings in the same font as the text."
          value={look.googleFonts?.heading}
          onChange={(typed) => onChange(withGoogleFont(look, "heading", typed))}
        />
      </div>
    </div>
  );
}

/**
 * The Fonts picker: Manrope and the other built-in fonts, or Google Font, which opens the fields
 * for a font from Google Fonts under it.
 */
function FontPicker({
  look,
  onChange,
}: {
  look: Appearance;
  onChange: (look: Appearance) => void;
}) {
  const [googleOpen, setGoogleOpen] = useState(false);
  const choice = fontChoice(look, googleOpen);
  const choose = (next: FontChoice) => {
    setGoogleOpen(next === GOOGLE_CHOICE);
    onChange(withFontChoice(look, next));
  };
  return (
    <section className="flex flex-col items-start gap-2">
      <SectionTitle>Fonts</SectionTitle>
      <Segmented
        label="The portfolio's font"
        options={FONT_OPTIONS}
        value={choice}
        onChange={choose}
      />
      {choice === GOOGLE_CHOICE && <GoogleFontFields look={look} onChange={onChange} />}
    </section>
  );
}

/** The look with a preset's font, corners and colors, keeping everything else it has. */
function withPreset(look: Appearance, preset: Appearance): Appearance {
  const { font, radius, light, dark } = preset;
  return { ...look, font, radius, light, dark };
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
      <div className="flex flex-wrap gap-6">
        <FontPicker look={look} onChange={update} />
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
