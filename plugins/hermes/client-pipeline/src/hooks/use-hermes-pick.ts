import { useQuery } from "@tanstack/react-query";
import { hermesSettingsQuery } from "#queries/hermes";
import { useModelPicksStore } from "#stores/model-picks";
import { type HermesPick, pickOf, shownProfile } from "#utils/hermes-pick";

/**
 * The profile and model picked on a page, kept in this browser, and a way to change them. A
 * profile since removed from Settings → Hermes reads as the default one.
 */
export function useHermesPick(feature: string): [HermesPick, (pick: HermesPick) => void] {
  const saved = useModelPicksStore((state) => state.picks[feature]);
  const pick = useModelPicksStore((state) => state.pick);
  const names = useQuery(hermesSettingsQuery).data?.profiles.map((p) => p.name) ?? [];
  const picked = pickOf(saved);
  const shown = { ...picked, profile: shownProfile(names, picked.profile) };
  return [shown, (next) => pick(feature, next)];
}
