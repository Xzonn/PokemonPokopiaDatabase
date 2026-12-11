import { parseTSV } from "@/utils/parser";

import raw from "./shop.txt?raw";

export const ShopStock = parseTSV(raw, (row) =>
  row["商品"].split("|").map((entry) => {
    const [id, count, price] = entry.split(",").map(Number);
    return { id, count, price, shop: row["商店"], condition: row["出现条件"], random: row["随机"] === "1" };
  }),
).flat();
