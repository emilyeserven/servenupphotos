import { useMemo } from "react";
import { usePluginManifests } from "#hooks/use-plugin-manifests";
import { useCombinedData } from "#stores/combined-data";
import { type FieldRules, NO_FIELD_RULES } from "#utils/field-rules";

/**
 * Every switched-on plugin's field rules (its manifest's `fieldRules`, such as Camera Overrides'),
 * as the next Commit will have them; none, frozen, while no such plugin is on.
 */
export function useFieldRules(): FieldRules {
  const { manifests } = usePluginManifests();
  const { data } = useCombinedData();
  return useMemo(() => {
    const rules = manifests.flatMap((manifest) => manifest.fieldRules?.(data) ?? []);
    return rules.length > 0 ? { rules, frozen: false } : NO_FIELD_RULES;
  }, [manifests, data]);
}
