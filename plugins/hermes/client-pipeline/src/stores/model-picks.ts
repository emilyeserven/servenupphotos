import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { ModelChoice } from "#utils/model-choice";

interface ModelPicksState {
  /** The model last picked on each page, by the page's name, such as "Bulk tagging". */
  picks: Record<string, ModelChoice>;
  /** Remembers the model picked on a page. */
  pick: (feature: string, choice: ModelChoice) => void;
}

/** The model last picked beside each page's Send to Hermes button, kept in this browser. */
export const useModelPicksStore = create<ModelPicksState>()(
  persist(
    (set) => ({
      picks: {},
      pick: (feature, choice) => set((state) => ({ picks: { ...state.picks, [feature]: choice } })),
    }),
    { name: "pipeline-hermes-model-picks", storage: createJSONStorage(() => localStorage) },
  ),
);
