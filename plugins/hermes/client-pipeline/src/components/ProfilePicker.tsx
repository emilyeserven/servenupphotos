import { useQuery } from "@tanstack/react-query";
import { hermesSettingsQuery } from "#queries/hermes";

interface ProfilePickerProps {
  /** The picked profile's name; "" for the default one. */
  value: string;
  onChange: (profile: string) => void;
  disabled?: boolean;
}

/**
 * The Hermes profile (a Bot in Hermes Desktop) to send a prompt to: the default one, or one saved
 * in Settings → Hermes. Shows nothing until a profile is saved there.
 */
export function ProfilePicker({ value, onChange, disabled }: ProfilePickerProps) {
  const profiles = useQuery(hermesSettingsQuery).data?.profiles ?? [];
  if (profiles.length === 0) return null;
  return (
    <select
      aria-label="Hermes profile"
      className="border-input bg-background h-9 max-w-48 min-w-0 rounded-md border px-3 text-sm"
      value={value}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value)}
    >
      <option value="">Default profile</option>
      {profiles.map((p) => (
        <option key={p.name} value={p.name}>
          {p.name}
        </option>
      ))}
    </select>
  );
}
