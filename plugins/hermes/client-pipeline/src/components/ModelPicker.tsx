import { useQuery } from "@tanstack/react-query";
import { type HermesModel, hermesModelsQuery } from "#queries/hermes";
import { type ModelChoice, byProvider, choiceFromValue, choiceValue } from "#utils/model-choice";
import { pickerView, shownValue } from "#utils/model-picker";

interface ModelPickerProps {
  /** The Hermes profile whose models it lists; "" for the default one. */
  profile: string;
  /** The picked model, or Hermes default. */
  value: ModelChoice;
  onChange: (choice: ModelChoice) => void;
  disabled?: boolean;
}

/**
 * The model to send a prompt to: Hermes default, or a model from a provider signed in on Hermes,
 * grouped by provider. A pick Hermes no longer lists shows as Hermes default.
 */
export function ModelPicker({ profile, value, onChange, disabled }: ModelPickerProps) {
  const { list, label, problem } = pickerView(useQuery(hermesModelsQuery(profile)));
  return (
    <select
      aria-label="Model"
      title={problem}
      className="border-input bg-background h-9 max-w-64 min-w-0 rounded-md border px-3 text-sm"
      value={shownValue(list, value)}
      disabled={disabled}
      onChange={(event) => onChange(choiceFromValue(event.target.value))}
    >
      <option value="">{label}</option>
      <ModelOptions list={list} />
    </select>
  );
}

/** One option group per provider, with its models. */
function ModelOptions({ list }: { list: HermesModel[] }) {
  return byProvider(list).map((group) => (
    <optgroup key={group.name} label={group.name}>
      {group.models.map((m) => (
        <option key={choiceValue(m)} value={choiceValue(m)}>
          {m.model}
        </option>
      ))}
    </optgroup>
  ));
}
