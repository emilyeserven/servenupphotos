import { useState } from "react";
import { GoogleFontField } from "#components/appearance/GoogleFontField";
import { Segmented } from "@servenup/shared/components/Segmented";
import { type Appearance, FONTS } from "@servenup/shared/utils/appearance";
import {
  BUILT_IN_FONTS,
  FONT_SOURCES,
  type FontPart,
  type FontSource,
  builtInFont,
  fontSource,
  withBuiltInFont,
  withFontSource,
  withGoogleFont,
} from "@servenup/shared/utils/appearance-fonts";

/** Where a font can come from, as the choices of a picker, in order. */
const SOURCE_OPTIONS = (Object.keys(FONT_SOURCES) as FontSource[]).map((value) => ({
  value,
  label: FONT_SOURCES[value],
}));

/** The built-in fonts as the choices listed under Built-In. */
const BUILT_IN_OPTIONS = BUILT_IN_FONTS.map((value) => ({ value, label: FONTS[value].label }));

/** What each part's picker says and asks, by part. */
const PARTS: Record<FontPart, { title: string; usual: string; help: string }> = {
  heading: {
    title: "Headers",
    usual: "The same font as the body.",
    help: "A font from Google Fonts for titles and headings, by its name there, such as Playfair Display. Visitors' browsers fetch it from Google.",
  },
  body: {
    title: "Body",
    usual: "Inter, which the site ships with.",
    help: "A font from Google Fonts for all of the portfolio's text, by its name there, such as Lora. Visitors' browsers fetch it from Google, and the built-in font shows until it loads.",
  },
};

/** What a picker shows under its choices: a note for Default, the built-in fonts, or the Google Font's name field. */
function SourceDetail({
  source,
  part,
  look,
  onChange,
}: {
  source: FontSource;
  part: FontPart;
  look: Appearance;
  onChange: (look: Appearance) => void;
}) {
  if (source === "default") {
    return <p className="text-muted-foreground text-xs">{PARTS[part].usual}</p>;
  }
  if (source === "builtin") {
    return (
      <Segmented
        label={`${PARTS[part].title}: built-in font`}
        options={BUILT_IN_OPTIONS}
        value={builtInFont(look, part)}
        onChange={(font) => onChange(withBuiltInFont(look, part, font))}
      />
    );
  }
  return (
    <GoogleFontField
      label={`${PARTS[part].title}: Google Font`}
      help={PARTS[part].help}
      value={look.googleFonts?.[part]}
      onChange={(typed) => onChange(withGoogleFont(look, part, typed))}
    />
  );
}

/**
 * The font picker of one part of the portfolio's text, its headers or its body: Default, Built-In
 * with the fonts the site ships with or a visitor's device has, or Google Font with a field for
 * its name.
 */
export function FontPicker({
  part,
  look,
  onChange,
}: {
  /** The part the font is for. */
  part: FontPart;
  look: Appearance;
  /** Called with the whole look when the part's font changes. */
  onChange: (look: Appearance) => void;
}) {
  const [googleOpen, setGoogleOpen] = useState(false);
  const source = fontSource(look, part, googleOpen);
  const choose = (next: FontSource) => {
    setGoogleOpen(next === "google");
    onChange(withFontSource(look, part, next));
  };
  return (
    <div className="flex flex-col items-start gap-2">
      <span className="text-sm font-medium">{PARTS[part].title}</span>
      <Segmented
        label={`${PARTS[part].title}: where the font comes from`}
        options={SOURCE_OPTIONS}
        value={source}
        onChange={choose}
      />
      <SourceDetail source={source} part={part} look={look} onChange={onChange} />
    </div>
  );
}
