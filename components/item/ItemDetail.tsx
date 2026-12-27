"use client";

import { Descriptions, DescriptionsProps, Table, Tag } from "antd";
import { FC } from "react";

import { HabitatData, HabitatDataById, ItemDataById, PokemonDataById } from "@/data";
import { ActivityNames, type ActivityReward, ActivityRewards } from "@/data/activity";
import type { Building } from "@/data/building";
import { dig, finds, flowers } from "@/data/field-rewards.json";
import type { FriendshipGifts } from "@/data/friendship-gift";
import type { HumanRecords } from "@/data/human-record";
import type { ItemInteractions } from "@/data/item-interaction";
import type { ItemHardness, ItemPlacements } from "@/data/item-placement";
import type { PokemonTrades } from "@/data/pokemon-trade";
import { RecipeBooks } from "@/data/recipe-book";
import type { RecipeSources } from "@/data/recipe-source";
import type { ShopStock } from "@/data/shop";
import type { TradeItems } from "@/data/trade";
import type { TrendItems } from "@/data/trend";
import { Event, Item } from "@/types";
import { DescriptionsCommonProps2, Link, TableCommonProps, getPokemonFullName } from "@/utils";

import { BuildingContents } from "./BuildingContents";
import { type Acquisition, ItemAcquisition } from "./ItemAcquisition";
import { ItemLink } from "./ItemLink";
import { ItemRecipes, RecipeMethod } from "./ItemRecipes";
import { RecordSources, RecordUnlocks } from "./RecordUnlocks";
import { HabitatLink } from "../habitat/HabitatLink";
import { HabitatTable } from "../habitat/HabitatTable";
import { AccessoryWearers, type Wearer } from "../pokemon/Accessories";
import { PokemonLink } from "../pokemon/PokemonLink";
import { TradeTable } from "../pokemon/TradeTable";
import { GlowingFlowers } from "../site/FieldRefresh";
import { percent } from "../site/GuideTable";
import { ShopRules, useShopOdds } from "../site/ShopOdds";

const interactionColors: Record<string, string> = {
  佩戴部位: "purple",
  环境影响: "cyan",
  电力属性: "gold",
  点火方式: "volcano",
};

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
    wearers?: Wearer[];
    acquisition?: Acquisition;
    donors: string[];
    exchanges: (Event["exchanges"][number] & { eventId: number; eventName: string })[];
    record?: (typeof HumanRecords)[number];
    offers: typeof PokemonTrades;
    trades: (Pick<(typeof TradeItems)[number], "type" | "count" | "chance"> & { conditions: string[] })[];
    moments: { id: number; name: string }[];
    placement?: ReturnType<typeof ItemPlacements.get>;
    interactions?: ReturnType<typeof ItemInteractions.get>;
    hardness?: ReturnType<typeof ItemHardness.get>;
    building?: Building;
    sources?: ReturnType<typeof RecipeSources.get>;
    inspiration?: number;
    water: string[];
    gifts: (Pick<(typeof FriendshipGifts)[number]["rewards"][number], "level" | "points" | "count"> & {
      pokemon: string;
    })[];
    stock: (Omit<(typeof ShopStock)[number], "id"> & { key: number })[];
    islands: { id: string; name: string; sources: string[] }[];
    appraisalRewards: AppraisalEntry[];
    appraisalSources: AppraisalEntry[];
    trend?: Pick<(typeof TrendItems)[number], "fixed" | "appearance">;
    wallpaper?: string[];
    trendReward?: boolean;
    itemSearch?: boolean;
  };
}

export const ItemDescription: FC<IProps> = ({ item, related }) => {
  const habitat = related.stock[0]?.habitat;
  if (habitat) {
    return (
      <div className="description">
        <HabitatLink
          id={habitat}
          showDetail={false}
        />
        <div>{HabitatDataById[habitat].description}</div>
      </div>
    );
  }
  if (item.description) return <div className="description">{item.description}</div>;
  if (related.record?.text) {
    return (
      <div className="description">
        <Link href="#记录正文">查看记录正文 ↓</Link>
      </div>
    );
  }

  const book = RecipeBooks.find((entry) => entry.id === item.id);
  if (!book) return null;
  const product = ItemDataById[book.products[0].item];
  return (
    <div className="description">
      成品“<Link href={`/i/${product.id}`}>{product.name}</Link>”的说明：{product.description}
    </div>
  );
};

export const ItemDetail: FC<IProps> = ({ item, related }) => {
  const odds = useShopOdds();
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
    wallpaper,
    trendReward,
    itemSearch,
  } = related;
  const books = RecipeBooks.filter((entry) => entry.products.some((product) => product.item === item.id));
  const descriptions = getDescriptions(item);
  const { placement, interactions, hardness, moments, sources, water, acquisition } = related;
  const other = acquisition?.dry || acquisition?.copy;
  if (other) {
    descriptions.push({
      key: "variant",
      label: "同名树木",
      children: (
        <div>
          {acquisition?.dry ? "需要已有的树木或照片才能复制。" : "由树木干燥产生，也可拍照复制。"}
          <Link href={`/i/${other}`}>
            查看{acquisition?.dry ? "干燥产生" : "需已有树木或照片"}的同名树木（{other}）
          </Link>
        </div>
      ),
    });
  }
  if (placement) {
    descriptions.push({
      key: "placement",
      label: "摆放",
      children: (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span>
            尺寸 {placement.size}，占地 {placement.space} 格
          </span>
          {!!placement.colors && <span>可上色部位：{placement.colors}</span>}
          {!!placement.patterns && <span>可彩绘部位：{placement.patterns}</span>}
          {!!placement.linking && <Tag color="purple">可调整拼接方式</Tag>}
        </div>
      ),
    });
  }
  for (const { label, effects } of interactions ?? []) {
    descriptions.push({
      key: label,
      label,
      children: (
        <div className="flex flex-wrap items-center gap-1">
          {effects.map((effect) => (
            <Tag
              key={effect}
              color={interactionColors[label]}
              className="m-0 tabular-nums"
            >
              {effect}
            </Tag>
          ))}
        </div>
      ),
    });
  }
  if (hardness) {
    descriptions.push({
      key: "hardness",
      label: "破坏硬度",
      children: (
        <div className="space-y-2">
          {hardness.map(({ durability, rockSmash, cut }, index) => (
            <div
              key={index}
              className="flex flex-wrap items-center gap-1"
            >
              {hardness.length > 1 && <strong>{index ? "其他场景形态" : "默认"}</strong>}
              <span className="mr-1 tabular-nums">耐久值 {durability}</span>
              {Object.entries({ 碎岩: rockSmash, 居合劈: cut }).map(([move, level]) => (
                <Tag
                  key={move}
                  className="m-0"
                  color={level === "无法破坏" ? "default" : level === "普通" ? "green" : "orange"}
                >
                  {move}：{level}
                </Tag>
              ))}
            </div>
          ))}
        </div>
      ),
    });
  }
  const { building } = related;
  if (building) {
    const isProduct = building.product === item.id;
    const links = isProduct ? building.kits : building.product ? [building.product] : [];
    descriptions.push({
      key: "building",
      label: "建造",
      children: (
        <div className="grid gap-1 tabular-nums">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Link href={`/buildings#building-${building.id}`}>{building.name}的建造条件 →</Link>
            <span>{building.duration}</span>
            {building.artisan > 0 && <span>工匠带队 {building.artisan} 分钟</span>}
            <span>需要 {building.total} 只宝可梦</span>
            {building.residents > 0 && <span>可入住 {building.residents} 只</span>}
          </div>
          <div>
            长 × 宽 × 高为 {building.size} 格，占地 {building.area} 格
          </div>
          {links.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span>{isProduct ? "套组" : "成品"}</span>
              {links.map((id) => (
                <ItemLink
                  key={id}
                  id={id}
                  name={ItemDataById[id].name}
                />
              ))}
            </div>
          )}
        </div>
      ),
    });
  }
  if (moments.length) {
    descriptions.push({
      key: "moments",
      label: "最佳瞬间",
      children: (
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          {moments.map((moment) => (
            <Link
              key={moment.id}
              href={`/best-moments#moment-${moment.id}`}
            >
              {moment.name}
            </Link>
          ))}
        </div>
      ),
    });
  }
  const fossil = finds.find((row) => row.kind === "化石" && row.id === item.id);
  if (fossil) {
    descriptions.push({
      key: "dig",
      label: "发光地面",
      children: (
        <div className="tabular-nums">
          <Link href={`/dream-islands/${dig.island}#发光地面`}>{dig.name}</Link>每次挖掘约为{" "}
          {(fossil.normal * 100).toFixed(4)}%，指定收藏物品登记满 {dig.threshold} 种后约为{" "}
          {(fossil.advanced * 100).toFixed(4)}%（全部开放、权重未衰减且成功取出）。
        </div>
      ),
    });
  }
  if (water.length) {
    descriptions.push({
      key: "water",
      label: "水域奖励",
      children: (
        <div className="space-y-1">
          {water.map((text) => (
            <div key={text}>{text}</div>
          ))}
          <Link href="/water-rewards">查看出现条件与概率 →</Link>
        </div>
      ),
    });
  }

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
  if (trend || wallpaper || trendReward) {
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
          {!!wallpaper && (
            <>
              <div>墙纸风格：{wallpaper.join("、")}</div>
              <Link href={`/trends#wallpaper-${item.id}`}>查看墙纸风格一览</Link>
            </>
          )}
          {trendReward ? (
            <div>
              <Link href="/trends#靓照奖励">靓照奖励候选</Link>
            </div>
          ) : null}
        </div>
      ),
    });
  }

  if (related.inspiration) {
    descriptions.push({
      key: "inspiration",
      label: "灵光一闪",
      children: (
        <Link href={`/i/${related.inspiration}#配方解锁方式`}>
          获得后学会制作{ItemDataById[related.inspiration].name}
        </Link>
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

      {!!related.wearers && <AccessoryWearers wearers={related.wearers} />}
      {!!building?.contents && (
        <section>
          <h2 id="建成后的摆设与地形">建成后的摆设与地形</h2>
          <BuildingContents rows={building.contents} />
        </section>
      )}
      {!!sources?.length && (
        <section>
          <h2
            id="配方解锁方式"
            className="scroll-mt-24"
          >
            配方解锁方式
          </h2>
          <Table<(typeof sources)[number]>
            {...TableCommonProps}
            className="guide-data-table"
            sticky={false}
            pagination={false}
            scroll={{ x: "100%" }}
            rowKey={({ method, detail }) => `${method}-${detail}`}
            dataSource={sources}
            columns={[
              { title: "解锁方式", width: "32%", render: (_, row) => <RecipeMethod method={row.method} /> },
              {
                title: "详细说明",
                render: (_, { href, detail, options }) =>
                  href ? (
                    <Link href={href}>{detail}</Link>
                  ) : (
                    <>
                      {detail || "—"}
                      {options.length > 0 && (
                        <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                          {options.map((id) => (
                            <ItemLink
                              key={id}
                              id={id}
                              name={ItemDataById[id].name}
                            />
                          ))}
                        </div>
                      )}
                    </>
                  ),
              },
            ]}
          />
        </section>
      )}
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
      <ItemRecipes
        id={item.id}
        processing={acquisition?.processing}
        printing={acquisition?.printing}
      />
      {item.id === flowers.item && <GlowingFlowers />}
      {!!acquisition && (
        <ItemAcquisition
          id={item.id}
          data={acquisition}
        />
      )}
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
                    count={cost > 1 ? cost : undefined}
                  />
                ),
              },
              {
                title: "兑换获得",
                render: (_, { item, quantity }) => (
                  <ItemLink
                    id={item}
                    name={ItemDataById[item].name}
                    count={quantity > 1 ? quantity : undefined}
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
              <Link href={`/human-records#record-${record.item}`}>查看人类的记录 →</Link>
            </div>
            <div className="mb-3">
              <RecordSources record={record} />
            </div>
            <div>{record.text}</div>
            {!!record.unlock && <RecordUnlocks record={record} />}
          </div>
        </section>
      ) : null}
      {related.offers.length > 0 && (
        <TradeTable
          offers={related.offers}
          item={item.id}
        />
      )}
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
                  ) : type === 3 ? (
                    <Link href="/trades#vespiquen">蜂女王</Link>
                  ) : (
                    <Link href="/trades#gimmighoul">索财灵与赛富豪</Link>
                  ),
              },
              {
                title: "方式",
                dataIndex: "type",
                width: "30%",
                render: (type: number, row) => (
                  <div>
                    {["可换得", "可交付", "随机获得", "彩绘家具"][type]}
                    {!!row.chance && <div className="tabular-nums">入选 {percent(row.chance)}</div>}
                    {row.conditions.map((text) => (
                      <div
                        key={text}
                        className="text-sm text-gray-600"
                      >
                        {text}
                      </div>
                    ))}
                  </div>
                ),
              },
              { title: "数量", dataIndex: "count", align: "right", width: 64, className: "tabular-nums" },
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
          {stock.some((row) => row.random) && (
            <>
              <ShopRules />
              {odds.controls}
            </>
          )}
          <Table<(typeof stock)[number]>
            {...TableCommonProps}
            className="guide-data-table"
            sticky={false}
            scroll={{ x: 790 }}
            pagination={false}
            rowKey="key"
            dataSource={stock}
            columns={[
              { title: "商店", dataIndex: "shop", width: "17%" },
              {
                title: "销售方式",
                dataIndex: "random",
                width: 120,
                render: (random: boolean, row) => (
                  <>
                    {random ? "每日随机商品" : "常驻商品"}
                    {!!row.label && <div className="text-sm text-gray-600">{row.label}</div>}
                  </>
                ),
              },
              { title: "每次购买", dataIndex: "count", align: "right", width: 88, className: "tabular-nums" },
              odds.limit,
              { title: "生活币", dataIndex: "price", align: "right", width: 80, className: "tabular-nums" },
              odds.chance,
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
