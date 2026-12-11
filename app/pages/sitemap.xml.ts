import { SitemapStream, streamToPromise } from "sitemap";

import { HabitatCategoryData, HabitatData, ItemData, PokemonData } from "@/data";
import { SITE_URL, getPokemonFullId } from "@/utils";

export async function GET() {
  const staticRoutes = [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/pokemon-list`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/habitat-list`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/event-list`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/about`, changeFrequency: "yearly", priority: 0.3 },
  ];

  const pokemonRoutes = PokemonData.map((p) => ({
    url: `${SITE_URL}/p/${getPokemonFullId(p)}`,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  const habitatRoutes = HabitatData.map((h) => ({
    url: `${SITE_URL}/h/${h.index.toString().padStart(3, "0")}`,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  const itemRoutes = ItemData.map((i) => ({
    url: `${SITE_URL}/i/${i.id}`,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  const habitatCategoryRoutes = HabitatCategoryData.map((category) => ({
    url: `${SITE_URL}/hc/${category.id}`,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  const stream = new SitemapStream({ hostname: SITE_URL });
  const xml = streamToPromise(stream);
  for (const { url, changeFrequency, priority } of [
    ...staticRoutes,
    ...pokemonRoutes,
    ...habitatRoutes,
    ...itemRoutes,
    ...habitatCategoryRoutes,
  ]) {
    stream.write({ url, changefreq: changeFrequency, priority });
  }
  stream.end();
  return new Response((await xml).toString(), { headers: { "Content-Type": "application/xml" } });
}
