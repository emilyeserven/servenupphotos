import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { usePluginManifests } from "#hooks/use-plugin-manifests";
import { pluginsQuery } from "#queries/plugins";
import { useCombinedData } from "#stores/combined-data";
import { type FieldRule, type FieldRules, fieldRulesOf } from "#utils/field-rules";

/**
 * Every switched-on plugin's field rules (its manifest's `fieldRules`, such as Camera Overrides' and
 * Custom Lenses'), as the next Commit will have them, with `own.plugin`'s rule in place of the one
 * it gives when `own` is given, such as its rules as edited but not saved (see `fieldRulesOf`).
 */
export function useFieldRules(own?: { plugin: string; rule: FieldRule }): FieldRules {
  const { manifests } = usePluginManifests();
  const { data } = useCombinedData();
  const plugins = useQuery(pluginsQuery).data?.plugins;
  return useMemo(() => {
    const given = manifests.map((m) => ({ plugin: m.id, rule: m.fieldRules?.(data) }));
    const off = (plugins ?? []).some((p) => p.fieldRules === true && !p.enabled);
    return fieldRulesOf(given, off, own);
  }, [manifests, data, plugins, own]);
}
