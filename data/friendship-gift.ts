import { parseTSV } from "@/utils/parser";

import raw from "./friendship-gift.txt?raw";

export const FriendshipGifts = parseTSV(raw, ({ 图鉴编号, ...rewards }) => ({
  pokemon: 图鉴编号,
  rewards: Object.entries(rewards).map(([threshold, value]) => {
    const [level, points] = threshold.split("/").map(Number);
    const [item, count] = value.split(",");
    return { level, points, item: count ? Number(item) : undefined, count: Number(count), pose: count ? "" : value };
  }),
}));
