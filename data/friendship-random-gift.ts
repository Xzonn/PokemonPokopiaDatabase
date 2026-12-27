import { parseTSV } from "@/utils/parser";

import gifts from "./friendship-random-gift.txt?raw";
import rules from "./friendship-rules.txt?raw";

export const [FriendshipRules] = parseTSV(rules, (row) => ({
  threshold: Number(row["门槛"]),
  feeding: Number(row["喂食"]),
  wish: Number(row["完成心愿"]),
  levelUp: Number(row["升级时设为"]),
  afterGift: Number(row["送礼后设为"]),
  minutes: Number(row["间隔分钟"]),
  cooldown: Number(row["共用冷却秒数"]),
}));

export const RandomGiftGroups = parseTSV(gifts, (row) => ({
  name: row["适用对象或地点"],
  gifts: row["礼物"].split("|").map((entry) => {
    const [item, count, weight] = entry.split(",").map(Number);
    return { item, count, weight, probability: weight / Number(row["总权重"]) };
  }),
}));
