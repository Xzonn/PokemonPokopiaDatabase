import { parseTSV } from "@/utils/parser";

import raw from "./appraisal.txt?raw";
import { dig, finds } from "./field-rewards.json";
import { ItemDataById } from "./item";
import { LocationDataById } from "./location";

export const AppraisalConditions = {
  "w28:5": { label: "推进心愿“将大遗失物装饰起来吧！”", href: "/wishes#wish-28" },
  "w82:3": { label: "推进心愿“摆放墨海马喷泉吧！”", href: "/wishes#wish-82" },
  "w88:3": { label: "推进心愿“打造求雨的地方吧！”", href: "/wishes#wish-88" },
  i414: { label: "曾获得冠冕", href: "/i/414" },
  i413: { label: "曾获得皇冠", href: "/i/413" },
};

export type AppraisalCondition = keyof typeof AppraisalConditions;

const entries = parseTSV(raw, (row) => ({
  source: Number(row["遗失物"]),
  item: Number(row["道具"]),
  count: Number(row["数量"]),
  weight: Number(row["权重"]),
  condition: row["条件"] as AppraisalCondition | "",
  locations: row["地点"] ? row["地点"].split("|").map(Number) : [],
}));

export const AppraisalGroups = [
  { item: 3998, series: "本体", color: "default" },
  { item: 3997, series: "本体", color: "default" },
  { item: 723, series: "冒泡泡", color: "cyan" },
  { item: 2646, series: "乐陶陶", color: "purple" },
].map((group) => ({
  ...group,
  name: ItemDataById[group.item].name,
  rewards: entries
    .filter(({ source }) => source === group.item)
    .map(({ item, count, weight, condition }) => ({ item, count, weight, condition })),
}));

export type AppraisalReward = (typeof AppraisalGroups)[number]["rewards"][number];

export function getAppraisalOdds(rewards: AppraisalReward[], unlocked?: ReadonlySet<AppraisalCondition>) {
  const eligible = rewards.map(({ condition, weight }) =>
    condition && unlocked && !unlocked.has(condition) ? 0 : weight,
  );
  const total = eligible.reduce((sum, weight) => sum + weight, 0);
  return rewards.map((reward, i) => ({ ...reward, probability: eligible[i] / total }));
}

export const AppraisalResults = AppraisalGroups.flatMap(({ item: source, rewards }) =>
  getAppraisalOdds(rewards).map((reward) => ({ ...reward, source })),
);

const islandFossils = new Map(finds.filter(({ kind }) => kind === "化石").map((row) => [row.id, row]));
export const FossilFinds = entries
  .filter(({ source }) => source === 0)
  .map((row) => {
    const island = islandFossils.get(row.item);
    return { ...row, island, locations: island ? [...row.locations, dig.island] : row.locations };
  });
export const FossilLocations = [
  ...[1, 2, 3, 4].map((id) => ({ id, name: LocationDataById[id].name })),
  { id: 12, name: LocationDataById[5].name },
  { id: 17, name: "云岛" },
  { id: dig.island, name: dig.name },
];
