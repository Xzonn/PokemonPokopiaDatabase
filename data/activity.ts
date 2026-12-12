export const ActivityNames = { "jump-rope": "跳大绳", "hide-and-sneak": "捉迷藏" } as const;

export type ActivityReward = {
  activity: keyof typeof ActivityNames;
  condition: string;
  item: number;
  count: string;
};

export const ActivityRewards: ActivityReward[] = [
  { activity: "jump-rope", condition: "跳过 10～49 次", item: 106, count: "3" },
  { activity: "jump-rope", condition: "跳过 50～99 次", item: 3994, count: "1" },
  { activity: "jump-rope", condition: "跳过 100 次以上", item: 3998, count: "1" },
  { activity: "hide-and-sneak", condition: "获胜，负责寻找的宝可梦赠送普通礼物", item: 2035, count: "3～4" },
  { activity: "hide-and-sneak", condition: "获胜，负责寻找的宝可梦赠送豪华礼物", item: 124, count: "3～4" },
];

export const OfferingEffects = [
  { flavor: "味道普通的", effect: "更容易与宝可梦变得亲近" },
  { flavor: "辣辣的", effect: "栖息地更容易出现宝可梦", color: "volcano" },
  { flavor: "涩涩的", effect: "更容易遇到带着罕见羽毛的宝可梦", color: "purple" },
  { flavor: "甜甜的", effect: "更容易找到远古之物", color: "magenta" },
  { flavor: "苦苦的", effect: "更容易找到稀有物品", color: "gold" },
  { flavor: "酸酸的", effect: "商店更容易上架好东西", color: "green" },
];

export const StampRewards = [
  { stamp: "初阶宝可梦", designs: 12, coins: 50 },
  { stamp: "进化后的宝可梦", designs: 7, coins: 100 },
  { stamp: "传说的宝可梦", designs: 4, coins: 200 },
  { stamp: "梦幻", designs: 1, coins: 1000 },
  { stamp: "集满 5 枚印章", coins: 1500, bonus: true },
];
