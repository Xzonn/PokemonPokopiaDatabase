import { SitemapStream, streamToPromise } from "sitemap";

import { HabitatCategoryData, HabitatData, ItemData, NAVIGATION_ITEMS, PokemonData } from "@/data";
import { DreamIslands } from "@/data/dream-island";
import { PreferenceGroups } from "@/data/preference";
import { SITE_URL, getPokemonFullId } from "@/utils";

export async function GET() {
  const staticRoutes = [
    ...NAVIGATION_ITEMS.map(({ path }) => ({
      url: `${SITE_URL}${path}`,
      changeFrequency: "weekly",
      priority: path === "/" ? 1 : 0.8,
    })),
    { url: `${SITE_URL}/about`, changeFrequency: "yearly", priority: 0.3 },
    ...PreferenceGroups.flatMap((group) =>
      group.values.map((name) => ({
        url: `${SITE_URL}/preferences/${encodeURIComponent(name)}`,
        changeFrequency: "weekly",
        priority: 0.6,
      })),
    ),
    ...DreamIslands.filter((island) => island.id).map((island) => ({
      url: `${SITE_URL}/dream-islands/${island.id}`,
      changeFrequency: "weekly",
      priority: 0.6,
    })),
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
