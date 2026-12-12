import { parseTSV } from "@/utils/parser";

import raw from "./shop.txt?raw";

export const ShopStock = parseTSV(raw, (row) =>
  row["商品"].split("|").map((entry) => {
    const [id, count, price] = entry.split(",").map(Number);
    return { id, count, price, shop: row["商店"], condition: row["出现条件"], random: row["随机"] === "1" };
  }),
).flat();

export function formatShopCondition(condition: string): string {
  const readable = condition
    .split(" 并且 ")
    .filter((part) => !/(?:^当天随机抽中该商品$|^无额外条件$|的商品池已启用$)/.test(part))
    .join(" 并且 ")
    .replace(/海边和山地的区域状态标志恰有一个成立 或者 海边和山地的区域状态标志均成立/g, "解锁暗沉沉海边或凸隆隆山地")
    .replace("（解锁暗沉沉海边或凸隆隆山地）", "解锁暗沉沉海边或凸隆隆山地")
    .replace(/海边和山地的区域状态标志恰有一个成立/g, "只解锁了暗沉沉海边和凸隆隆山地中的一处")
    .replace(/海边和山地的区域状态标志均成立/g, "解锁暗沉沉海边和凸隆隆山地")
    .replace(/（不满足（商品记录\d+（(.+?)）尚未购买））/g, "已购买“$1”")
    .replace(/(已购买“[^”]+”)(?: 并且 \1)+/g, "$1")
    .replace(/商品记录\d+（(.+?)）尚未购买/g, "尚未购买“$1”")
    .replace(/商品记录\d+（(.+?)）的历史状态标志已设置/g, "曾购买“$1”")
    .replaceAll("追加内容1已开放", "开放“冒泡泡”")
    .replaceAll("追加内容2已开放", "开放“乐陶陶”")
    .replace("建造<$bname(110)>吧！", "建造橙色小屋吧！")
    .replace(/委托\d+：“([^”]+)”达到状态\d+/g, "推进心愿“$1”")
    .replace(/完成委托\d+：“([^”]+)”/g, "完成心愿“$1”")
    .replace(/主线任务分组\d+（(.+?)）达到阶段\d+/g, "推进主线“$1”")
    .replace(/功能开放标志\d+已开启/g, "解锁相应功能")
    .replace(/任务分组\d+关联任务的状态标志已设置/g, "推进相关心愿")
    .replace(/“([^”]+)”的获得登记标志已设置/g, "曾获得“$1”")
    .replace(/事件\d+的状态等于\d+/g, "完成相关剧情")
    .replace("材料单套组中存在尚未学会的配方", "套组中还有未学会的配方")
    .replaceAll(" 并且 ", "，且")
    .replaceAll(" 或者 ", "，或");
  return readable || "—";
}
