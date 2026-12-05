import { ModelPicker } from "#components/ModelPicker";
import { ProfilePicker } from "#components/ProfilePicker";
import { type HermesPick, withProfile } from "#utils/hermes-pick";

interface HermesPickersProps {
  value: HermesPick;
  onChange: (pick: HermesPick) => void;
  disabled?: boolean;
}

/** The profile to send to, when any is saved, and the model, from that profile's providers. */
export function HermesPickers({ value, onChange, disabled }: HermesPickersProps) {
  return (
    <>
      <ProfilePicker
        value={value.profile}
        disabled={disabled}
        onChange={(profile) => onChange(withProfile(value, profile))}
      />
      <ModelPicker
        profile={value.profile}
        value={value}
        disabled={disabled}
        onChange={(choice) => onChange({ ...choice, profile: value.profile })}
      />
    </>
  );
}
