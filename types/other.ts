import { FC } from "react";

import { Habitat, HabitatCategory } from "./habitat";
import { Item } from "./item";
import { Pokemon } from "./pokemon";

export interface NavigationItem {
  path: string;
  label: string;
  icon: string;
  searchTerms?: string[];
  language?: "zh" | "zh-hans" | "zh-hant" | "ja" | "en";
}

export type SearchResult =
  | {
      type: "pokemon";
      data: Pokemon;
    }
  | {
      type: "habitat";
      data: Habitat | HabitatCategory;
    }
  | {
      type: "item";
      data: Item;
    }
  | {
      type: "navigation";
      data: NavigationItem;
    };

export type Commentary = Record<string, FC>;
