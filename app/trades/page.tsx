import { Card, Input, Select, Table, type TableColumnsType, Tag } from "antd";
import { useState } from "react";

import { ItemLink } from "@/components/item/ItemLink";
import { PokemonIconWithName } from "@/components/pokemon/PokemonIcon";
import { GuideIntro, GuidePagination, RelatedGuides, percent } from "@/components/site/GuideTable";
import { ItemDataById } from "@/data/item";
import { PokemonDataById } from "@/data/pokemon";
import { TradeItems } from "@/data/trade";
import { TableCommonProps } from "@/utils/consts";

import { withPageTheme } from "../layout";

const offers = TradeItems.filter((entry) => entry.type === 0);
const deposits = TradeItems.filter((entry) => entry.type === 1);
const gifts = TradeItems.filter((entry) => entry.type === 2);
const groupIds = [...new Set(offers.flatMap(({ groups }) => groups.map(([id]) => id)))].sort((a, b) => a - b);
const groupNames = new Map(groupIds.map((id, index) => [id, `组合 ${String.fromCharCode(65 + index)}`]));
const groupTotals = new Map(
  groupIds.map((id) => [
    id,
    offers.reduce((sum, { groups }) => sum + (groups.find(([group]) => group === id)?.[1] ?? 0), 0),
  ]),
);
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

function TradesPage() {
  const [offerQuery, setOfferQuery] = useState("");
  const [giftQuery, setGiftQuery] = useState("");
  const [group, setGroup] = useState<number>();
  const offerKeyword = offerQuery.trim().toLowerCase();
  const giftKeyword = giftQuery.trim().toLowerCase();
  const groupWeight = (entry: (typeof offers)[number]) => entry.groups.find(([id]) => id === group)?.[1] ?? 0;
  const offerColumns: TableColumnsType<(typeof offers)[number]> = [
    { ...itemColumn, title: "商品", width: "33%" },
    { title: "商品价值", width: 94, align: "right", dataIndex: "value", sorter: (a, b) => a.value - b.value },
    {
      title: "组内概率",
      width: 88,
      align: "right",
      sorter: group === undefined ? undefined : (a, b) => groupWeight(a) - groupWeight(b),
      render: (_, entry) => {
        if (group === undefined) return <span className="text-gray-500">按组合查看</span>;
        return <strong className="tabular-nums">{percent(groupWeight(entry) / groupTotals.get(group)!)}</strong>;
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
    .sort((a, b) => groupWeight(b) - groupWeight(a));
  const giftMatches = gifts.filter((entry) => ItemDataById[entry.item].name.toLowerCase().includes(giftKeyword));

  return (
    <>
      <GuideIntro title="宝可梦交换">
        在奶仙啵啵的饰品商店可以交换饰品。向索财灵或赛富豪交付指定道具，可以随机获得一份礼物。
      </GuideIntro>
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
                  商品价值用于比较交换道具的价值。选择商品组合可查看各商品在组内抽取一次的概率，按该组合全部商品均符合出现条件计算。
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
            scroll={{ x: 485 }}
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
      <RelatedGuides paths={["/shop-list", "/item-list", "/friendship-gifts", "/photo-styles"]} />
    </>
  );
}

export default withPageTheme(TradesPage);
