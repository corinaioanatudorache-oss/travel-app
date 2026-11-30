import type { Locale, Region } from "./database.types";
import { getMessages } from "./i18n";

export const continents: { id: string; region: Exclude<Region, "The Americas">; label: Record<Locale, string> }[] = [
  { id: "africa", region: "Africa", label: { en: "Africa", ro: "Africa" } },
  { id: "asia", region: "Asia", label: { en: "Asia", ro: "Asia" } },
  { id: "europe", region: "Europe", label: { en: "Europe", ro: "Europa" } },
  { id: "north-america", region: "North America", label: { en: "North America", ro: "America de Nord" } },
  { id: "south-america", region: "South America", label: { en: "South America", ro: "America de Sud" } },
  { id: "oceania", region: "Oceania", label: { en: "Oceania", ro: "Oceania" } },
  { id: "antarctica", region: "Antarctica", label: { en: "Antarctica", ro: "Antarctica" } },
];

export function getTravelTopics(locale: Locale) {
  const text = getMessages(locale);
  return [
    {
      id: "nature-hikes",
      title: text.natureHikesTitle,
      description: text.natureHikesDescription,
      category: text.natureHikesCategory,
    },
    {
      id: "natural-places",
      title: text.naturalPlacesTitle,
      description: text.naturalPlacesDescription,
      category: text.naturalPlacesCategory,
    },
    {
      id: "travel-tips",
      title: text.travelTipsTitle,
      description: text.travelTipsDescription,
      category: text.travelTipsCategory,
    },
    {
      id: "recommendations",
      title: text.recommendationsTitle,
      description: text.recommendationsDescription,
      category: text.recommendationsCategory,
    },
    {
      id: "city-breaks",
      title: text.cityBreaksTitle,
      description: text.cityBreaksDescription,
      category: text.cityBreaksCategory,
    },
  ];
}
