import { parseTSV } from "@/utils/parser";

import raw from "./friendship-gift.txt?raw";

export const FriendshipGifts = parseTSV(raw, ({ 图鉴编号, ...rewards }) => ({
  pokemon: 图鉴编号,
  rewards: Object.entries(rewards).flatMap(([threshold, value]) => {
    if (!value) return [];
    const [level, points] = threshold.split("/").map(Number);
    const [item, count] = value.split(",");
    const [name, pose, face] = value.split("|");
    return [
      {
        level,
        points,
        item: count ? Number(item) : undefined,
        count: Number(count || 0),
        name: count ? "" : name,
        pose: Number(pose || 0),
        face: Number(face || 0),
      },
    ];
  }),
}));
