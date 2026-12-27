import { Card, Tag } from "antd";
import { FC, Fragment } from "react";

import { EventTable, ItemLink } from "@/components";
import { RelatedGuides } from "@/components/site/GuideTable";
import { EventData, ItemDataById } from "@/data";
import { DEFAULT_TITLE, Link } from "@/utils";

import { withPageTheme } from "../layout";

export const metadata = {
  title: `活动一览 - ${DEFAULT_TITLE}`,
  description: "在《宝可梦 Pokopia》中举办的近期活动。",
};

const giftColors = { 共通密语: "purple", 联网领取: "green", 单次序列号: "blue" };
const gifts: {
  title: string;
  type: keyof typeof giftColors;
  code?: string;
  period: string;
  condition?: string;
  ended?: boolean;
  items: [id: number, count?: number][];
}[] = [
  {
    title: "暖洋洋温馨套组",
    type: "共通密语",
    code: "ENJ0YH0L1DAYS",
    period: "2026 年 12 月 10 日～2027 年 2 月 4 日",
    items: [[1500], [1513], [1501], [1699], [1723], [1911, 10]],
  },
  {
    title: "闪亮亮时尚套组",
    type: "共通密语",
    code: "CELEBRATE30TH",
    period: "2026 年 11 月 12 日～2027 年 1 月 7 日",
    items: [[1513], [1657], [1664], [1795], [1806], [2064]],
  },
  {
    title: "树果家具套组",
    type: "单次序列号",
    period: "2026 年 10 月 29 日起",
    condition:
      "购买日本、韩国及东南亚等指定地区的《宝可梦 Pokopia + 扩展票》实体版附赠。日版树果家具序列号无有效期限制。",
    items: [[1533], [1535], [1536], [1539]],
  },
  {
    title: "度假风家具套组",
    type: "共通密语",
    code: "D1VE1NTHESEA",
    period: "2026 年 10 月 7 日～2028 年 2 月 29 日",
    items: [[1344], [1345], [1341], [1342], [1532]],
  },
  {
    title: "稀有宝可金属 × 30",
    type: "单次序列号",
    period: "2026 年 6 月 9 日～2027 年 8 月 31 日",
    condition: "购买《宝可梦 Pokopia 扩展票》后通过邮件领取序列号。序列号有效至 2027 年 9 月 30 日。",
    items: [[121, 30]],
  },
  {
    title: "《快乐快乐月刊》2026 年 5 月号特典",
    type: "单次序列号",
    period: "2026 年 4 月 15 日～2026 年 7 月 12 日",
    condition: "购买日本《快乐快乐月刊》2026 年 5 月号附赠。",
    ended: true,
    items: [[1546], [1547], [1550]],
  },
  {
    title: "吉利蛋盆栽",
    type: "共通密语",
    code: "P0K0P1AGARDENS",
    period: "2026 年 3 月 31 日～2026 年 10 月 7 日",
    condition: "纪念在伦敦、柏林和巴黎举办的 Pokopia Gardens 线下活动。",
    ended: true,
    items: [[1576]],
  },
  {
    title: "《快乐快乐月刊》2026 年 4 月号特典",
    type: "单次序列号",
    period: "2026 年 3 月 13 日～2026 年 6 月 12 日",
    condition: "购买日本《快乐快乐月刊》2026 年 4 月号附赠。",
    ended: true,
    items: [[1697], [2045], [2340, 10], [55, 10]],
  },
  {
    title: "抢先购买特典：百变怪地垫",
    type: "联网领取",
    period: "2026 年 3 月 5 日～2027 年 1 月 31 日",
    condition: "无",
    items: [[1643]],
  },
  {
    title: "预购特典：扁平盆栽",
    type: "单次序列号",
    period: "2026 年 3 月 5 日～2027 年 2 月 10 日",
    condition: "通过日本 Amazon、美国 Best Buy、英国 ShopTo 等指定渠道预购游戏附赠。",
    items: [[1531]],
  },
  {
    title: "官方入门书特典",
    type: "单次序列号",
    period: "2026 年 3 月 5 日～2027 年 3 月 5 日",
    condition: "购买日本《宝可梦 Pokopia》官方入门攻略书附赠。",
    items: [[764], [2045], [407, 10], [1419, 5], [404, 5]],
  },
  {
    title: "宝可梦情报局活动：大口吃套组",
    type: "单次序列号",
    period: "2026 年 3 月 5 日～2027 年 2 月 28 日",
    condition:
      "参与宝可梦情报局在 X 举办的发售纪念活动获取。活动已于 2026 年 3 月 5 日结束，序列号有效至 2027 年 2 月 28 日。",
    items: [
      [2340, 2],
      [2035, 2],
      [14, 2],
    ],
  },
];

const islands = [
  {
    title: "PokémonXP & Worlds 岛",
    code: "JW7M XKP2",
    period: "2026 年 8 月 29 日起",
    description: "纪念 2026 宝可梦世界锦标赛与 PokémonXP。",
    image: "https://i.imgur.com/6CT0C6D.jpeg",
  },
  {
    title: "《快乐快乐月刊》联动岛",
    code: "MJ6X RRMQ",
    period: "2026 年 5 月起",
    image: "https://i.imgur.com/liQc75M.jpeg",
  },
  {
    title: "YUMMYYUMMY 岛",
    code: "03X3 H83D",
    period: "2026 年 4 月 28 日起",
    image: "https://i.imgur.com/Sc0nqTk.jpeg",
  },
  {
    title: "花江夏树的花酱岛",
    code: "MYRS 615H",
    period: "2026 年 4 月 25 日起",
    description: "声优花江夏树联动云岛。",
    image: "https://i.imgur.com/Kc8zvJl.jpeg",
  },
  {
    title: "Dozle 社的 Dozle 岛",
    code: "BVLC 8WX6",
    period: "2026 年 4 月 9 日起",
    image: "https://i.imgur.com/FZ8uLgq.jpeg",
  },
  {
    title: "Colorful Peach 联动岛",
    code: "0XGP 4N31",
    period: "2026 年 3 月 31 日起",
    image: "https://i.imgur.com/pVepse7.jpeg",
  },
  {
    title: "宜家 20 周年纪念岛",
    code: "0SJ8 5TRX",
    period: "2026 年 4 月 1 日～2026 年 6 月 30 日",
    description: "纪念宜家进入日本 20 周年。",
    image: "https://i.imgur.com/GsDmtd0.jpeg",
    ended: true,
  },
  {
    title: "宝可梦情报局小镇",
    code: "PXQC G03S",
    period: "2026 年 3 月 6 日起",
    image: "https://i.imgur.com/d5cPVn2.jpg",
  },
  {
    title: "狩野英孝的 EIKO 市",
    code: "QBRK 7FVM",
    period: "2026 年 8 月 12 日前",
    image: "https://i.imgur.com/YbYmJB2.jpg",
    ended: true,
  },
  {
    title: "指原莉乃的指原岛",
    code: "MGL4 83P4",
    period: "2026 年 8 月 12 日前",
    image: "https://i.imgur.com/OPxq9lN.jpg",
    ended: true,
  },
];

const codeClassName =
  "inline-block select-all rounded-md bg-purple-50 px-2 py-1 font-mono text-base font-semibold tracking-wider text-purple-800";

const HabitatListPage: FC = () => (
  <Fragment key="habitat-list">
    <section>
      <h1>活动一览</h1>
    </section>

    <section>
      <h2 id="活动宝可梦">活动宝可梦</h2>
      <p>
        活动期间，可在已重建宝可梦中心的干巴巴荒野、暗沉沉海边、凸隆隆山地、亮晶晶空岛和空空镇参加活动。展开“奖励”可查看材料的收集地点、开放条件与兑换清单。
      </p>
      <EventTable data={EventData} />
    </section>

    <section>
      <h2 id="神秘礼物">神秘礼物</h2>
      <p>
        与<Link href="https://za.xzonn.top/%E8%81%94%E7%BD%91%E6%B4%BB%E5%8A%A8">《传说 Z-A》</Link>
        类似，可以在游戏中输入共通密语、使用单次序列号或联网领取神秘礼物。
      </p>
      <div className="activity-card-container">
        {gifts.map(({ title, type, code, period, condition, ended, items }) => (
          <Card
            key={title}
            title={title}
            extra={
              <div className="flex items-center gap-1.5">
                {ended ? <Tag className="m-0">已结束</Tag> : null}
                <Tag
                  className="m-0"
                  color={giftColors[type]}
                >
                  {type}
                </Tag>
              </div>
            }
            className="min-w-0"
            classNames={{ title: "whitespace-normal", body: "space-y-3" }}
          >
            {code ? <code className={codeClassName}>{code}</code> : null}
            <div className="text-sm text-gray-600">
              <b>领取时间</b>：{period}
            </div>
            {condition ? (
              <div>
                <b>领取条件</b>：{condition}
              </div>
            ) : null}
            <div className="grid grid-cols-2 gap-2 border-t border-gray-100 pt-3">
              {items.map(([id, count]) => (
                <div
                  key={id}
                  className="flex flex-wrap items-center"
                >
                  <ItemLink
                    id={id}
                    name={ItemDataById[id].name}
                    count={count}
                  />
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </section>

    <section>
      <h2 id="官方云岛">官方云岛</h2>
      <p>
        在获得护目镜后，可以通过输入密语进入其他人的云岛参观（需要加入 Nintendo Switch Online
        会员）。在参观时可以用相机拍照，从而利用宝可梦中心的打印机复制道具。
      </p>
      <div className="activity-card-container">
        {islands.map(({ title, code, period, description, image, ended }) => (
          <Card
            key={code}
            title={title}
            extra={ended ? <Tag>已结束</Tag> : null}
            className="min-w-0"
            classNames={{ title: "whitespace-normal", body: "space-y-3" }}
          >
            <div>
              <b>密语</b>：<code className={codeClassName}>{code}</code>
            </div>
            <div className="text-sm text-gray-600">
              <b>公开时间</b>：{period}
            </div>
            {description ? <div>{description}</div> : null}
            {image ? (
              <img
                loading="lazy"
                src={image}
                referrerPolicy="no-referrer"
                alt={title}
                width={160}
                height={120}
                className="image-x aspect-4/3 w-full text-transparent"
              />
            ) : null}
          </Card>
        ))}
      </div>
    </section>
    <RelatedGuides
      fullWidth
      paths={["/activities", "/challenges", "/pokemon-list", "/item-list"]}
    />
  </Fragment>
);

export default withPageTheme(HabitatListPage);
