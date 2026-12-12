import { parseTSV } from "@/utils/parser";

import raw from "./item-collection.txt?raw";
import exclusions from "./item-search.txt?raw";

const bookNames = ["收藏", "收藏（活动）", "收藏（冒泡泡）", "收藏（乐陶陶）"];

export const ItemCollectionBooks = parseTSV(raw, (row) => ({
  name: bookNames[Number(row["收藏编号"])],
  ids: row["道具编号"].split("|").map(Number),
}));

export const ItemCollectionBookById = Object.fromEntries(
  ItemCollectionBooks.flatMap(({ name, ids }) => ids.map((id) => [id, name])),
);

export const ItemSearchBlocks = new Set(
  parseTSV(exclusions, (row) => row["不可搜索的方块"].split("|").map(Number)).flat(),
);
