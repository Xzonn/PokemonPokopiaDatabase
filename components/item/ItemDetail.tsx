"use client";

import { Descriptions, DescriptionsProps, Table, Tag } from "antd";
import { FC } from "react";

import { HabitatData, ItemDataById, PokemonDataById } from "@/data";
import { ActivityNames, type ActivityReward, ActivityRewards } from "@/data/activity";
import type { FriendshipGifts } from "@/data/friendship-gift";
import type { HumanRecords } from "@/data/human-record";
import { RecipeBooks } from "@/data/recipe-book";
import type { ShopStock } from "@/data/shop";
import type { TradeItems } from "@/data/trade";
import type { TrendItems } from "@/data/trend";
import { Event, Item } from "@/types";
import { DescriptionsCommonProps2, Link, TableCommonProps, getPokemonFullName } from "@/utils";

import { ItemLink } from "./ItemLink";
import { ItemRecipes } from "./ItemRecipes";
import { HabitatTable } from "../habitat/HabitatTable";
import { PokemonLink } from "../pokemon/PokemonLink";
import { percent } from "../site/GuideTable";

const getDescriptions = (item: Item): NonNullable<DescriptionsProps["items"]> => [
  {
    key: "id",
    label: "道具编号",
    children: item.id,
  },
  {
    key: "category",
    label: "分类",
    children: item.category || "—",
  },
  {
    key: "label",
    label: "标签",
    children: item.label || "—",
  },
  {
    key: "value",
    label: "交易价值",
    children: item.value ? (
      <>
        <div>通常：{item.value}</div>
        <div>喜爱：{Math.floor(item.value * 1.5)}</div>
      </>
    ) : (
      "—"
    ),
  },
  {
    key: "favorites",
    label: "喜欢的类别",
    children: item.favorites?.length
      ? item.favorites.map((name, i) => (
          <div key={i}>
            <Link href={`/preferences/${name}`}>{name}</Link>
          </div>
        ))
      : "—",
  },
  // {
  //   key: "obtains",
  //   label: "获取方式",
  //   children: item.obtains.map((o, i) => <div key={i}>{o}</div>),
  // },
];

type AppraisalEntry = {
  item: number;
  count: number;
  probability: number;
  condition?: { href: string; label: string };
};

function ItemAppraisalTable({ entries, source }: { entries: AppraisalEntry[]; source?: number }) {
  const title = source ? "鉴定结果" : "遗失物鉴定";
  const pool = source ?? (entries.length === 1 ? entries[0].item : undefined);
  return (
    <section>
      <h2
        id={title}
        className="scroll-mt-24"
      >
        {title}
      </h2>
      <Table<AppraisalEntry>
        {...TableCommonProps}
        className="guide-data-table"
        sticky={false}
        scroll={{ x: 350 }}
        pagination={false}
        rowKey="item"
        columns={[
          {
            title: source ? "道具" : "来源遗失物",
            render: (_, { item, count, condition }) => (
              <div className="space-y-1">
                <ItemLink
                  id={item}
                  name={ItemDataById[item].name}
                  count={count > 1 ? count : undefined}
                />
                {condition ? (
                  <div className="text-xs">
                    <Link href={condition.href}>{condition.label}</Link>
                  </div>
                ) : null}
              </div>
            ),
          },
          {
            title: "鉴定概率",
            dataIndex: "probability",
            align: "right",
            className: "tabular-nums",
            width: 120,
            defaultSortOrder: "descend",
            sorter: (a, b) => a.probability - b.probability,
            render: (probability: number) => percent(probability),
          },
        ]}
        dataSource={entries}
      />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="text-gray-600">概率按奖池的全部解锁条件均满足时计算。</span>
        <Link href={pool === undefined ? "/appraisals" : `/appraisals#appraisal-${pool}`}>查看鉴定奖池 →</Link>
      </div>
    </section>
  );
}

interface IProps {
  item: Item;
  related: {
    donors: string[];
    exchanges: (Event["exchanges"][number] & { eventId: number; eventName: string })[];
    record?: (typeof HumanRecords)[number];
    trades: Pick<(typeof TradeItems)[number], "type" | "count">[];
    gifts: (Pick<(typeof FriendshipGifts)[number]["rewards"][number], "level" | "points" | "count"> & {
      pokemon: string;
    })[];
    stock: (Omit<(typeof ShopStock)[number], "id"> & { key: number })[];
    islands: { id: string; name: string; sources: string[] }[];
    appraisalRewards: AppraisalEntry[];
    appraisalSources: AppraisalEntry[];
    trend?: Pick<(typeof TrendItems)[number], "fixed" | "appearance">;
    trendReward?: boolean;
    itemSearch?: boolean;
  };
}

export const ItemDetail: FC<IProps> = ({ item, related }) => {
  const availableHabitats = HabitatData.filter((h) => h.detail.some((d) => d.itemId === item.id));
  const activityRewards = ActivityRewards.filter((reward) => reward.item === item.id);
  const {
    donors,
    exchanges,
    record,
    trades,
    gifts,
    stock,
    islands,
    appraisalRewards,
    appraisalSources,
    trend,
    trendReward,
    itemSearch,
  } = related;
  const books = RecipeBooks.filter((entry) => entry.products.some((product) => product.item === item.id));
  const descriptions = getDescriptions(item);

  if (itemSearch !== undefined) {
    descriptions.push({
      key: "item-search",
      label: "物品搜索",
      children: (
        <Link href={`/item-search#search-item-${item.id}`}>
          {itemSearch ? "登记后可在图鉴中搜索" : "方块不支持搜索"}
        </Link>
      ),
    });
  }
  if (trend || trendReward) {
    descriptions.push({
      key: "trend",
      label: "潮流与靓照",
      children: (
        <div className="space-y-1">
          {trend ? (
            <>
              {trend.fixed.length > 0 && <div>固定符合：{trend.fixed.join("、")}</div>}
              {trend.appearance.length > 0 && <div>上色或彩绘后符合：{trend.appearance.join("、")}</div>}
              <div>
                <Link href={`/trends#trend-item-${item.id}`}>查看道具的潮流搭配</Link>
              </div>
            </>
          ) : null}
          {trendReward ? (
            <div>
              <Link href="/trends#靓照奖励">靓照奖励候选</Link>
            </div>
          ) : null}
        </div>
      ),
    });
  }

  if (books.length > 0) {
    descriptions.push({
      key: "recipe-books",
      label: (
        <span
          id="材料单"
          className="inline-block scroll-mt-24"
        >
          材料单
        </span>
      ),
      children: books.map(({ id }) => (
        <div key={id}>
          <ItemLink
            id={id}
            name={ItemDataById[id].name}
          />
        </div>
      )),
    });
  }
  if (donors.length > 0) {
    descriptions.push({
      key: "pokemon-gift",
      label: (
        <span
          id="宝可梦赠礼"
          className="inline-block scroll-mt-24"
        >
          宝可梦赠礼
        </span>
      ),
      children: donors.map((id) => (
        <div key={id}>
          <PokemonLink name={getPokemonFullName(PokemonDataById[id])} />
        </div>
      )),
    });
  }

  return (
    <>
      <section>
        <p>
          <strong>{item.name}</strong>是《宝可梦 Pokopia》中的道具之一
          {item.category ? `，属于“${item.category}”分类` : null}。
        </p>
      </section>

      <section>
        <h2
          id="基本信息"
          className="scroll-mt-24"
        >
          基本信息
        </h2>
        <Descriptions
          {...DescriptionsCommonProps2}
          items={descriptions}
        />
      </section>

      {appraisalRewards.length > 0 && (
        <ItemAppraisalTable
          entries={appraisalRewards}
          source={item.id}
        />
      )}
      {appraisalSources.length > 0 && <ItemAppraisalTable entries={appraisalSources} />}

      {activityRewards.length > 0 && (
        <section>
          <h2 id="常驻玩法奖励">常驻玩法奖励</h2>
          <Table<ActivityReward>
            {...TableCommonProps}
            className="guide-data-table"
            sticky={false}
            scroll={undefined}
            pagination={false}
            rowKey="activity"
            dataSource={activityRewards}
            columns={[
              {
                title: "玩法",
                render: (_, { activity }) => <Link href={`/activities#${activity}`}>{ActivityNames[activity]}</Link>,
              },
              { title: "达成条件", dataIndex: "condition" },
              { title: "数量", width: 64, align: "right", className: "tabular-nums", dataIndex: "count" },
            ]}
          />
        </section>
      )}

      {availableHabitats?.length ? (
        <section>
          <h2
            id="可以组成的栖息地"
            className="scroll-mt-24"
          >
            可以组成的栖息地
          </h2>
          <HabitatTable data={availableHabitats} />
        </section>
      ) : null}
      <ItemRecipes id={item.id} />
      {exchanges.length > 0 && (
        <section>
          <h2
            id="活动兑换"
            className="scroll-mt-24"
          >
            活动兑换
          </h2>
          <Table<(typeof exchanges)[number]>
            {...TableCommonProps}
            className="guide-data-table"
            sticky={false}
            scroll={{ x: "100%" }}
            pagination={false}
            rowKey={({ eventId, material, item, cost, quantity }) =>
              `${eventId}-${material}-${item}-${cost}-${quantity}`
            }
            dataSource={exchanges}
            columns={[
              {
                title: "活动",
                render: (_, { eventId, eventName }) => <Link href={`/event-list#event-${eventId}`}>{eventName}</Link>,
              },
              {
                title: "消耗材料",
                render: (_, { material, cost }) => (
                  <ItemLink
                    id={material}
                    name={ItemDataById[material].name}
                    count={cost}
                  />
                ),
              },
              {
                title: "兑换获得",
                render: (_, { item, quantity }) => (
                  <ItemLink
                    id={item}
                    name={ItemDataById[item].name}
                    count={quantity}
                  />
                ),
              },
            ]}
          />
        </section>
      )}
      {record ? (
        <section>
          <h2
            id="记录正文"
            className="scroll-mt-24"
          >
            记录正文
          </h2>
          <div className="guide-record mx-auto max-w-3xl">
            <div className="mb-3 flex flex-wrap items-center gap-2 border-b border-purple-100 pb-2 text-sm">
              <Tag color="purple">{record.categoryName}</Tag>
              <span className="tabular-nums">记录编号 {record.recordId}</span>
              <span>{record.bookName}</span>
            </div>
            <div className="mb-3 flex flex-wrap gap-x-3 gap-y-1 text-sm">
              <span className="font-semibold">位置</span>
              {record.locations.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                >
                  {label}
                </Link>
              ))}
              <span className="text-gray-600">{record.locations.length ? record.method : "—"}</span>
            </div>
            <div>{record.text}</div>
            {record.unlock ? (
              <div className="mt-3 border-t border-purple-100 pt-2">
                <Tag
                  color="purple"
                  className="whitespace-normal"
                >
                  解锁内容：{record.unlock}
                </Tag>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}
      {trades.length > 0 && (
        <section>
          <h2
            id="交换"
            className="scroll-mt-24"
          >
            交换
          </h2>
          <Table<(typeof trades)[number]>
            {...TableCommonProps}
            sticky={false}
            scroll={{ x: "100%" }}
            pagination={false}
            rowKey="type"
            dataSource={trades}
            columns={[
              {
                title: "交换对象",
                render: (_, { type }) =>
                  type === 0 ? (
                    <Link href="/trades#alcremie">奶仙啵啵</Link>
                  ) : (
                    <Link href="/trades#gimmighoul">索财灵与赛富豪</Link>
                  ),
              },
              {
                title: "方式",
                dataIndex: "type",
                width: "30%",
                render: (type: number) => ["可换得", "可交付", "随机获得"][type],
              },
              { title: "数量", dataIndex: "count", align: "right", width: 64 },
            ]}
          />
        </section>
      )}
      {gifts.length > 0 && (
        <section>
          <h2
            id="friendship"
            className="scroll-mt-24"
          >
            友好度礼物
          </h2>
          <Table<(typeof gifts)[number]>
            {...TableCommonProps}
            className="guide-data-table"
            sticky={false}
            scroll={{ x: "100%" }}
            pagination={false}
            rowKey={({ pokemon, level }) => `${pokemon}-${level}`}
            dataSource={gifts}
            columns={[
              {
                title: "宝可梦",
                render: (_, { pokemon }) => <PokemonLink name={getPokemonFullName(PokemonDataById[pokemon])} />,
              },
              { title: "等级", dataIndex: "level", width: 64 },
              { title: "所需点数", dataIndex: "points", align: "right", width: 88 },
              { title: "数量", dataIndex: "count", align: "right", width: 64 },
            ]}
          />
        </section>
      )}
      {stock.length > 0 && (
        <section>
          <h2
            id="商店"
            className="scroll-mt-24"
          >
            商店
          </h2>
          <Table<(typeof stock)[number]>
            {...TableCommonProps}
            className="guide-data-table"
            sticky={false}
            scroll={{ x: "100%" }}
            pagination={false}
            rowKey="key"
            dataSource={stock}
            columns={[
              { title: "商店", dataIndex: "shop", width: "21%" },
              {
                title: "销售方式",
                dataIndex: "random",
                width: "18%",
                render: (random: boolean) => (random ? "每日随机商品" : "常驻商品"),
              },
              { title: "数量", dataIndex: "count", align: "right", width: "12%" },
              { title: "生活币", dataIndex: "price", align: "right", width: "14%" },
              { title: "出现条件", dataIndex: "condition" },
            ]}
          />
          <Link href={`/shop-list?item=${item.id}`}>查看商店商品 →</Link>
        </section>
      )}
      {islands.length > 0 && (
        <section>
          <h2
            id="梦岛"
            className="scroll-mt-24"
          >
            梦岛
          </h2>
          <Table<(typeof islands)[number]>
            {...TableCommonProps}
            sticky={false}
            scroll={{ x: "100%" }}
            pagination={false}
            rowKey="id"
            dataSource={islands}
            columns={[
              {
                title: "梦岛",
                width: "45%",
                render: (_, { id, name }) => <Link href={id ? `/dream-islands/${id}` : "/dream-islands"}>{name}</Link>,
              },
              { title: "获取途径", dataIndex: "sources", render: (sources: string[]) => sources.join("、") },
            ]}
          />
        </section>
      )}
    </>
  );
};
