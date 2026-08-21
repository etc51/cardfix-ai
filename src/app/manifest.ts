import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CardFix AI — карточки для маркетплейсов",
    short_name: "CardFix AI",
    description:
      "AI-студия для создания SEO, описаний и фотореалистичных слайдов карточек Ozon и Wildberries.",
    start_url: "/",
    display: "standalone",
    background_color: "#f3f2f8",
    theme_color: "#6957f5",
    lang: "ru",
  };
}
