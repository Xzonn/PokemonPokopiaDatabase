import { DreamIslands, DreamTreasure } from "./dream-island";
import { dig, finds } from "./field-rewards.json";
import { ItemData, ItemDataById } from "./item";
import { ItemRecipes } from "./item-recipe";
import { LocationDataById } from "./location";
import { ShopStock } from "./shop";

export const CollectiblePacks = ["本体", "冒泡泡", "乐陶陶"];

// 发光挖掘表：三个唱片组在地图中使用不同的奖池。
const glowingAreas = [[1, 2, 3, 4, 5, 17], [6, 17], [17]] as const;

// 固定掉落表与地图掉落关联。键为本站道具编号，值为本站城镇编号。
const fixedCdTowns: Record<number, number> = {
  2279: 6,
  3751: 1,
  3755: 3,
  3756: 1,
  3757: 3,
  3760: 4,
  3762: 2,
  3763: 2,
  3764: 1,
  3765: 4,
  3774: 3,
};

const dollFinds: Record<number, { town: number; note?: string }> = {
  540: { town: 6, note: "接受“寻找宝石海星玩偶吧！”后，在与轻飘飘探险过的洞窟挖掘" },
  1270: { town: 3 },
  1506: { town: 5, note: "调查红色精灵球" },
  1508: { town: 6 },
  1564: { town: 2 },
  1565: { town: 1 },
  1682: { town: 4 },
  1689: { town: 3 },
};

export type CollectibleSource = {
  kind: string;
  label: string;
  href?: string;
  detail?: string;
  items?: { id: number; count: number }[];
};

const town = (id: number) => {
  const label = id === 17 ? "云岛" : LocationDataById[id].name;
  return { label, href: `/location-list#${label}` };
};

const islandById = Object.fromEntries(DreamIslands.map((island) => [island.id, island]));
const dreamLocation = (id: string) => ({ label: islandById[id].name, href: `/dream-islands/${id}#宝物` });

const islandFinds = (id: number) =>
  finds
    .filter((row) => row.id === id)
    .map(({ normal, advanced }) => ({
      kind: "发光挖掘点",
      label: dig.name,
      href: `/dream-islands/${dig.island}#发光地面`,
      detail: `每次挖掘 ${(normal * 100).toFixed(2)}%，登记满 ${dig.threshold} 种后 ${(advanced * 100).toFixed(2)}%`,
    }));

export const MusicCDs = ItemData.flatMap((item) => {
  const number = item.description?.match(/^音乐CD No\.(\d+)/)?.[1];
  if (!number) return [];
  const track = Number(number);
  const pack = track < 100 ? 0 : track < 110 ? 1 : 2;
  const pools = new Set(
    DreamTreasure.filter((reward) => reward.type === 0 && reward.id === item.id).map(({ pool }) => pool),
  );
  const sources: CollectibleSource[] = [
    ...glowingAreas[pack].map((area) => ({ kind: "发光挖掘点", ...town(area) })),
    ...islandFinds(item.id),
    ...DreamIslands.filter(({ pools: islandPools }) => islandPools.some((pool) => pools.has(pool))).map(({ id }) => ({
      kind: "梦岛宝物",
      ...dreamLocation(id),
    })),
  ];
  const fixedTown = fixedCdTowns[item.id];
  if (fixedTown) {
    const detail =
      item.id === 3763
        ? "圣特安努号的 CD 架"
        : item.id === 3755
          ? "博物馆的 CD 架"
          : item.id === 2279
            ? undefined
            : "调查 CD 架";
    sources.unshift({ kind: "固定地点", ...town(fixedTown), detail });
  }
  return [{ item, track, pack, sources }];
}).sort((a, b) => a.track - b.track);

export const DreamDolls = DreamIslands.flatMap((island) =>
  island.dolls.map((id) => {
    const sources: CollectibleSource[] = islandFinds(id);
    const find = dollFinds[id];
    if (find) {
      sources.push({ kind: id === 1506 ? "固定地点" : "发光挖掘点", ...town(find.town), detail: find.note });
    }
    if (id === 2497) {
      sources.push({
        kind: "心愿剧情",
        label: "寻找奶仙啵啵的朋友吧！",
        href: "/wishes#wish-87",
        detail: "接受心愿时由奶仙啵啵赠送",
      });
    }
    for (const stock of ShopStock.filter((stock) => stock.id === id)) {
      const isCloud = stock.shop === "云岛商店";
      const condition = stock.condition;
      sources.push({
        kind: "商店",
        label: isCloud ? "云岛商店" : "空空镇商店",
        href: "/shop-list",
        detail: [`${stock.price} 生活币`, condition === "—" ? "" : condition].filter(Boolean).join(" · "),
      });
    }
    for (const recipe of ItemRecipes.filter((recipe) => recipe.item === id && recipe.method === 2)) {
      sources.push({ kind: "3D打印", label: "登记后可在电脑打印", items: recipe.materials });
    }
    return {
      item: ItemDataById[id],
      pack: id === 540 ? 1 : id === 2497 ? 2 : 0,
      island,
      sources,
    };
  }),
);
