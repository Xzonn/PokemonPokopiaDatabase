import { parseTSV } from "@/utils/parser";

import raw from "./shop.txt?raw";

export const ShopGroups = parseTSV(raw, (row) => ({
  region: row["区域"],
  levels: row["等级要求"]
    ? row["等级要求"].split("|").map((requirement) => {
        const [region, level] = requirement.split(",");
        return { region, level: Number(level) };
      })
    : [],
  extra: row["附加条件"],
  stock: row["商品"].split("|").map((entry) => {
    const fields = entry.split(",");
    const [id, count, price, limit, pool, base, habitat, book] = fields.slice(0, 8).map(Number);
    return {
      id,
      count,
      price,
      limit,
      pool,
      base,
      habitat,
      book,
      label: fields[8],
      shop: row["商店"],
      condition: row["出现条件"],
      random: row["随机"] === "1",
    };
  }),
}));

export const ShopStock = ShopGroups.flatMap(({ stock }) => stock);
