import { ItemData } from "./item";
import { PokemonData } from "./pokemon";

const flavors = ["甜甜的", "酸酸的", "辣辣的", "苦苦的", "涩涩的", "味道普通的"];
const tags = [
  ...new Set([
    ...PokemonData.flatMap((pokemon) => pokemon.favorites),
    ...PokemonData.map((pokemon) => pokemon.flavorTag).filter(Boolean),
    ...ItemData.flatMap((item) => item.favorites),
  ]),
];
export const PreferenceGroups = [
  { name: "喜欢的东西", values: tags.filter((tag) => !flavors.includes(tag)) },
  { name: "口味", values: flavors.filter((tag) => tags.includes(tag)) },
  { name: "环境", values: [...new Set(PokemonData.map((pokemon) => pokemon.environment).filter(Boolean))] },
];

export function getPreferenceEntries(name: string) {
  return {
    pokemon: PokemonData.filter(
      (entry) => entry.environment === name || entry.flavorTag === name || entry.favorites.includes(name),
    ),
    items: ItemData.filter((item) => item.favorites.includes(name)),
  };
}
