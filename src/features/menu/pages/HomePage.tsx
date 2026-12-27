import { ScrollReveal } from "@/components/common/ScrollReveal";
import { DishSuggestions } from "../components/DishSuggestions";
import { HomeHero } from "../components/HomeHero";
import { MenuCatalog } from "../components/MenuCatalog";
import { RecommendationPanel } from "../components/RecommendationPanel";

export function HomePage() {
  return (
    <>
      <HomeHero />
      <ScrollReveal>
        <DishSuggestions />
      </ScrollReveal>
      <ScrollReveal delayMs={40}>
        <RecommendationPanel />
      </ScrollReveal>
      <ScrollReveal delayMs={80}>
        <MenuCatalog preview />
      </ScrollReveal>
    </>
  );
}
