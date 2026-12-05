import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { HermesPick } from "#utils/hermes-pick";

interface ModelPicksState {
  /**
   * The profile and model last picked on each page, by the page's name, such as "Bulk tagging".
   * Picks saved before profiles could be picked have no profile; read them with `pickOf`.
   */
  picks: Record<string, Partial<HermesPick>>;
  /** Remembers the profile and model picked on a page. */
  pick: (feature: string, choice: HermesPick) => void;
}

/** The profile and model last picked beside each page's Send to Hermes button, kept in this browser. */
export const useModelPicksStore = create<ModelPicksState>()(
  persist(
    (set) => ({
      picks: {},
      pick: (feature, choice) => set((state) => ({ picks: { ...state.picks, [feature]: choice } })),
    }),
    { name: "pipeline-hermes-model-picks", storage: createJSONStorage(() => localStorage) },
  ),
);
