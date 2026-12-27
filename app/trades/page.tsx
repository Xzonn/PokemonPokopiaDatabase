import { Card, Input, Select, Table, type TableColumnsType, Tag } from "antd";
import { useState } from "react";

import { ItemLink } from "@/components/item/ItemLink";
import { PokemonIconWithName } from "@/components/pokemon/PokemonIcon";
import { PokemonLink } from "@/components/pokemon/PokemonLink";
import { TradeTable } from "@/components/pokemon/TradeTable";
import { GuideIntro, GuidePagination, RelatedGuides, percent } from "@/components/site/GuideTable";
import { ItemDataById } from "@/data/item";
import { PokemonDataById } from "@/data/pokemon";
import type { PokemonTrades } from "@/data/pokemon-trade";
import { TradeItems } from "@/data/trade";
import { TableCommonProps } from "@/utils/consts";

import { withPageTheme } from "../layout";

const offers = TradeItems.filter((entry) => entry.type === 0);
const deposits = TradeItems.filter((entry) => entry.type === 1);
const gifts = TradeItems.filter((entry) => entry.type === 2);
const groupIds = [...new Set(offers.flatMap(({ groups }) => groups.map(([id]) => id)))].sort((a, b) => a - b);
const groupNames = new Map(groupIds.map((id, index) => [id, `组合 ${String.fromCharCode(65 + index)}`]));
const furniture = TradeItems.filter((entry) => entry.type === 3);
const giftTotal = gifts.reduce((sum, entry) => sum + entry.value, 0);
const itemColumn = {
  title: "道具",
  render: (_: unknown, entry: (typeof TradeItems)[number]) => (
    <ItemLink
      id={entry.item}
      count={entry.count > 1 ? entry.count : undefined}
      name={ItemDataById[entry.item].name}
    />
  ),
};
const giftColumns: TableColumnsType<(typeof gifts)[number]> = [
  itemColumn,
  {
    title: "获得概率",
    width: 115,
    align: "right",
    sorter: (a, b) => a.value - b.value,
    defaultSortOrder: "descend",
    render: (_, entry) => <strong className="tabular-nums">{percent(entry.value / giftTotal)}</strong>,
  },
  {
    title: "权重",
    width: 72,
    align: "right",
    render: (_, entry) => <span className="text-gray-500 tabular-nums">{entry.value}</span>,
  },
];

function TradesPage({ trades }: { trades: typeof PokemonTrades }) {
  const [offerQuery, setOfferQuery] = useState("");
  const [giftQuery, setGiftQuery] = useState("");
  const [group, setGroup] = useState<number>();
  const offerKeyword = offerQuery.trim().toLowerCase();
  const giftKeyword = giftQuery.trim().toLowerCase();
  const groupChance = (entry: (typeof offers)[number]) => entry.groups.find(([id]) => id === group)?.[1] ?? 0;
  const offerColumns: TableColumnsType<(typeof offers)[number]> = [
    { ...itemColumn, title: "商品", width: "24%" },
    {
      title: "商品价值",
      width: 105,
      align: "right",
      className: "tabular-nums",
      dataIndex: "value",
      sorter: (a, b) => a.value - b.value,
    },
    {
      title: "两轮入选",
      align: "right",
      width: 125,
      className: "tabular-nums",
      sorter: (a, b) => a.chance - b.chance,
      render: (_, entry) => (
        <>
          <strong>{percent(entry.chance)}</strong>
          {!!entry.single && <div className="text-xs text-gray-500">每色 {percent(entry.single)}</div>}
        </>
      ),
    },
    {
      title: "组内概率",
      width: 110,
      align: "right",
      sorter: group === undefined ? undefined : (a, b) => groupChance(a) - groupChance(b),
      render: (_, entry) => {
        if (group === undefined) return <span className="text-gray-500">按组合查看</span>;
        return <strong className="tabular-nums">{percent(groupChance(entry))}</strong>;
      },
    },
    {
      title: "商品组合",
      render: (_, entry) => (
        <div className="flex flex-wrap gap-1">
          {entry.groups.map(([id, , condition]) => (
            <Tag
              color={id === group ? "purple" : undefined}
              className="hover:border-primary m-0 cursor-pointer p-0"
              key={id}
            >
              <button
                type="button"
                aria-pressed={id === group}
                className="block cursor-pointer px-2"
                onClick={() => setGroup(id === group ? undefined : id)}
              >
                {groupNames.get(id)}
                {!!condition && ` · ${condition}`}
              </button>
            </Tag>
          ))}
        </div>
      ),
    },
  ];
  const offerMatches = offers
    .filter(
      (entry) =>
        ItemDataById[entry.item].name.toLowerCase().includes(offerKeyword) &&
        (group === undefined || entry.groups.some(([id]) => id === group)),
    )
    .sort((a, b) => groupChance(b) - groupChance(a));
  const giftMatches = gifts.filter((entry) => ItemDataById[entry.item].name.toLowerCase().includes(giftKeyword));

  return (
    <>
      <GuideIntro title="宝可梦交换">
        查询擅长交易的宝可梦每天提供的商品，也可以查看奶仙啵啵的饰品、蜂女王的彩绘家具和索财灵与赛富豪的随机奖励。
      </GuideIntro>
      <TradeTable offers={trades} />
      <section>
        <div className="mx-auto max-w-6xl">
          <Card
            className="border-purple-200 bg-purple-50"
            style={{ position: "static" }}
          >
            <div className="flex flex-wrap items-center gap-4">
              <PokemonIconWithName
                pokemon={PokemonDataById["30019-1"]}
                size={72}
                link
              />
              <div className="min-w-44 flex-1">
                <h2
                  id="alcremie"
                  className="scroll-mt-24"
                  style={{ margin: 0, textAlign: "left" }}
                >
                  奶仙啵啵
                </h2>
                <div className="mt-1 text-sm text-gray-700">
                  第一轮从组合 A～D 中等概率选出 3 组，第二轮从 E～I 中选出 3 组，每组抽一件，第二轮排除已经入选的道具。
                  两轮入选率按全部候选开放计算，组内概率按单独抽取该组计算。云岛跳过功能开放检查。随机上色的商品入选后，含原色在内的
                  19 种颜色等概率出现。
                </div>
              </div>
            </div>
          </Card>
          <div className="mt-4 flex flex-wrap gap-2">
            <Input
              aria-label="搜索交换商品"
              placeholder="搜索交换商品"
              className="w-full sm:max-w-64"
              allowClear
              value={offerQuery}
              onChange={(event) => setOfferQuery(event.target.value)}
            />
            <Select
              aria-label="商品组合"
              placeholder="全部商品组合"
              className="min-w-40"
              allowClear
              value={group}
              onChange={setGroup}
              options={groupIds.map((value) => ({ value, label: groupNames.get(value) }))}
            />
          </div>
          <div className="mt-3 text-xs text-gray-500 lg:hidden">向左滑动表格可查看商品所属组合。</div>
          <Table<(typeof offers)[number]>
            key={group ?? "all"}
            {...TableCommonProps}
            className="guide-data-table"
            scroll={{ x: 740 }}
            rowKey={(entry) => `${entry.item}-${entry.count}`}
            columns={offerColumns}
            dataSource={offerMatches}
            pagination={GuidePagination}
          />
        </div>
      </section>
      <section>
        <div className="mx-auto max-w-6xl">
          <Card
            className="border-purple-200 bg-white"
            style={{ position: "static" }}
          >
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex gap-3">
                <PokemonIconWithName
                  pokemon={PokemonDataById["205"]}
                  size={72}
                  link
                />
                <PokemonIconWithName
                  pokemon={PokemonDataById["206"]}
                  size={72}
                  link
                />
              </div>
              <div className="min-w-44 flex-1">
                <h2
                  id="gimmighoul"
                  className="scroll-mt-24"
                  style={{ margin: 0, textAlign: "left" }}
                >
                  索财灵与赛富豪
                </h2>
                <div className="mt-1 text-sm text-gray-700">
                  交付清单中的道具后，从奖励表中抽取一项。表中的数量为该项礼物的获得数量。
                </div>
              </div>
            </div>
          </Card>
          <h3>
            可交付的道具 <Tag color="purple">{deposits.length} 种</Tag>
          </h3>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,9rem),1fr))] gap-2">
            {deposits.map((entry) => (
              <div
                key={entry.item}
                className="guide-tile flex items-center px-2 py-1.5"
              >
                <ItemLink
                  id={entry.item}
                  count={entry.count > 1 ? entry.count : undefined}
                  name={ItemDataById[entry.item].name}
                />
              </div>
            ))}
          </div>
          <h3>随机获得的道具</h3>
          <Input
            aria-label="搜索随机奖励"
            placeholder="搜索随机奖励"
            className="w-full sm:max-w-64"
            allowClear
            value={giftQuery}
            onChange={(event) => setGiftQuery(event.target.value)}
          />
          <Table<(typeof gifts)[number]>
            {...TableCommonProps}
            className="guide-data-table"
            scroll={{ x: 350 }}
            rowKey={(entry) => `${entry.item}-${entry.count}`}
            columns={giftColumns}
            dataSource={giftMatches}
            pagination={GuidePagination}
          />
        </div>
      </section>
      <section>
        <h2
          id="vespiquen"
          className="scroll-mt-24"
        >
          蜂女王的彩绘家具
        </h2>
        <div className="mx-auto max-w-6xl">
          <div className="mb-3 text-sm leading-relaxed text-gray-600 tabular-nums">
            每天可向
            <PokemonLink name="蜂女王" />
            交付一次
            <ItemLink
              id={3994}
              name={ItemDataById[3994].name}
              count={3}
            />
            。从已开放的家具中不放回地抽取 4 件，再从已开放的花纹中等概率选择。全部开放时有 53
            条家具记录，其中自然风储物柜占 2 条。每种花纹的概率为 1/130（约 0.77%）。
          </div>
          <Table<(typeof furniture)[number]>
            {...TableCommonProps}
            className="guide-data-table"
            scroll={{ x: 500 }}
            rowKey="item"
            dataSource={furniture}
            pagination={GuidePagination}
            columns={[
              itemColumn,
              {
                title: "所属内容",
                render: (_, row) => (
                  <Tag color={["green", "cyan", "purple"][row.value]}>{["本篇", "冒泡泡", "乐陶陶"][row.value]}</Tag>
                ),
              },
              { title: "单格概率", align: "right", className: "tabular-nums", render: (_, row) => percent(row.single) },
              {
                title: "四格至少一次",
                align: "right",
                className: "tabular-nums",
                render: (_, row) => percent(row.chance),
              },
            ]}
          />
        </div>
      </section>
      <RelatedGuides paths={["/shop-list", "/item-list", "/friendship-gifts", "/photo-styles"]} />
    </>
  );
}

export default withPageTheme(TradesPage);
