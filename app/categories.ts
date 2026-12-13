export type CategoryKey = "lighting" | "trash" | "green" | "pothole" | "other";

export type Category = {
  key: CategoryKey;
  label: string;
  emoji: string;
  color: string;
  titlePlaceholder: string;
  descriptionPlaceholder: string;
};

export const CATEGORIES: Category[] = [
  {
    key: "lighting",
    label: "Iluminat defectuos",
    emoji: "💡",
    color: "#d97706",
    titlePlaceholder: "Ex: Stâlp stins pe strada Mare",
    descriptionPlaceholder: "De când nu funcționează? Sunt mai mulți stâlpi afectați?",
  },
  {
    key: "trash",
    label: "Gunoi",
    emoji: "🗑️",
    color: "#475569",
    titlePlaceholder: "Ex: Pubelă care se revarsă",
    descriptionPlaceholder: "Ce fel de deșeuri sunt și cât de mult s-a adunat?",
  },
  {
    key: "green",
    label: "Spațiu verde neîngrijit",
    emoji: "🌳",
    color: "#15803d",
    titlePlaceholder: "Ex: Iarbă netunsă în parc",
    descriptionPlaceholder: "Ce ar trebui făcut: tuns, curățat, copaci căzuți?",
  },
  {
    key: "pothole",
    label: "Groapă",
    emoji: "🕳️",
    color: "#dc2626",
    titlePlaceholder: "Ex: Groapă adâncă în carosabil",
    descriptionPlaceholder: "Cât de mare e și pe ce bandă se află?",
  },
  {
    key: "other",
    label: "Altele",
    emoji: "📍",
    color: "#7c3aed",
    titlePlaceholder: "Ex: Bancă ruptă în stație",
    descriptionPlaceholder: "Descrie pe scurt problema.",
  },
];

export function getCategory(key: string | null | undefined): Category {
  return CATEGORIES.find((c) => c.key === key) ?? CATEGORIES[CATEGORIES.length - 1];
}
