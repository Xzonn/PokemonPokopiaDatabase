import { Event } from "@/types";
import { parseTSV } from "@/utils";

import raw from "./event.txt?raw";

export const EventData = parseTSV<Event>(raw, (dict) => {
  const [pot, partyMaterial, partyReward] = dict["派对奖励"]?.split(",").map(Number) ?? [];
  const item: Event = {
    id: parseInt(dict["编号"]),
    name: dict["中文名"],
    dates: dict["举办日期"] ? dict["举办日期"].split("|").map((date) => date.split(",") as [string, string]) : [],
    pokemon: dict["相关宝可梦"] ? dict["相关宝可梦"].split("|") : [],
    imageUrl: dict["图片"],
    newsUrl: dict["官网"],
    acquisition: dict["获取方式"],
    phases: dict["收集条件"].split("|").map((phase) => {
      const [material, start, end, condition, source] = phase.split(",");
      return { material: Number(material), start, end, condition, source };
    }),
    exchanges: dict["兑换道具"].split("|").map((exchange) => {
      const [material, cost, item, quantity] = exchange.split(",").map(Number);
      return { material, cost, item, quantity };
    }),
    party: pot ? { pot, material: partyMaterial, reward: partyReward } : undefined,
  };
  return item;
});
