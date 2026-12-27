import { parseTSV } from "@/utils/parser";

import itemText from "./trend-item.txt?raw";
import modelText from "./trend-model.txt?raw";
import patternText from "./trend-pattern.txt?raw";
import rewardText from "./trend-reward.txt?raw";
import traitText from "./trend-trait.txt?raw";
import wallpaperText from "./trend-wallpaper.txt?raw";

export const TrendStyles = ["帅气", "美丽", "可爱", "聪明", "强壮"] as const;
export const TrendStyleColors = {
  帅气: "blue",
  美丽: "purple",
  可爱: "magenta",
  聪明: "cyan",
  强壮: "volcano",
};

export const getTrendStyles = (mask: number) => TrendStyles.filter((_, index) => mask & (1 << index));

const paintColors = [
  "白",
  "红",
  "蓝",
  "黄",
  "绿",
  "蓝绿",
  "橙",
  "紫",
  "棕",
  "浅蓝",
  "红紫",
  "浅绿",
  "卡其",
  "深紫",
  "深蓝",
  "黑",
  "灰",
  "粉红",
];

export const TrendItems = parseTSV(itemText, (row) => {
  const paint =
    row["上色规则"] === "-"
      ? []
      : row["上色规则"].split("|").map((rule) => {
          const [style, mask, slots] = rule.split(":").map(Number);
          return { style: TrendStyles[style], colors: paintColors.filter((_, index) => mask & (1 << index)), slots };
        });
  const fixed = getTrendStyles(Number(row["固定风格"]));
  const patterns = getTrendStyles(Number(row["彩绘风格"]));
  return {
    item: Number(row["道具"]),
    fixed,
    patterns,
    paint,
    appearance: [...new Set([...patterns, ...paint.map(({ style }) => style)])],
  };
});

export const TrendItemsById = Object.fromEntries(TrendItems.map((row) => [row.item, row]));

export const TrendWallpapers = parseTSV(wallpaperText, (row) => ({
  item: Number(row["道具"]),
  styles: getTrendStyles(Number(row["固定风格"])),
}));

export const TrendPatterns = parseTSV(patternText, (row) => ({
  icon: Number(row["图案"]),
  styles: getTrendStyles(Number(row["风格"])),
  item: Number(row["材料单"]),
}));

export const TrendTraits = parseTSV(traitText, (row) => ({
  name: row["特征"],
  recommended: row["可推荐"].split("|"),
  inviteOnly: row["仅可直接邀请"] ? row["仅可直接邀请"].split("|") : [],
}));

export const TrendModels = parseTSV(modelText, (row) => ({
  style: TrendStyles[Number(row["风格"])],
  models: ["模特一", "模特二", "模特三"].map((column) => {
    const [trait, name] = row[column].split("：");
    return { trait, name };
  }),
}));

export const TrendRewards = parseTSV(rewardText, (row) => ({
  style: TrendStyles[Number(row["风格"])],
  tier: Number(row["评价档"]),
  item: Number(row["道具"]),
  condition: row["条件"] !== "-",
  weight: Number(row["权重"]),
}));
