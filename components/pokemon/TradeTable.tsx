import { Input, Select, Table, Tag } from "antd";
import { useEffect, useState } from "react";

import { ItemDataById } from "@/data/item";
import { PokemonDataById } from "@/data/pokemon";
import type { PokemonTrades } from "@/data/pokemon-trade";
import { rates } from "@/data/shop-odds.json";
import { TableCommonProps, getPokemonFullName } from "@/utils";

import { PokemonLink } from "./PokemonLink";
import { ItemLink } from "../item/ItemLink";
import { GuideActions, GuidePagination, percent } from "../site/GuideTable";
import { type Area, ShopDaySelect, areas, useShopDay } from "../site/ShopOdds";

type Offer = (typeof PokemonTrades)[number];

function traderName(id: string) {
  const pokemon = PokemonDataById[id];
  return pokemon.formName ? `${pokemon.name}（${pokemon.formName}）` : pokemon.name;
}

function tradeRows(offers: Offer[], trader: string, area: Area, day: number, register: boolean) {
  const furniture: Record<number, number[]> = rates[area].furniture;
  const groups = Map.groupBy(offers, (offer) => offer.item);
  return [...groups].flatMap(([item, entries]) => {
    const shared = entries.filter((row) => {
      if (row.pokemon || (register && row.kind === "金属")) return false;
      return area === "普通区域商店" || row.cloud;
    });
    const owners = entries.filter((row) => row.pokemon).map((row) => row.pokemon);
    const variants = trader ? [trader] : shared.length ? [...owners, ""] : owners;
    return variants.flatMap((owner) => {
      const sources = [...entries.filter((row) => owner && row.pokemon === owner), ...shared].map((row) => ({
        ...row,
        chance: row.furniture ? furniture[row.furniture][day] : row.chance,
      }));
      if (!sources.length) return [];
      const chance = 1 - sources.reduce((miss, source) => miss * (1 - source.chance), 1);
      return [{ key: `${item}-${owner}`, item, owner, sources, chance, others: owners.length > 0 }];
    });
  });
}

export function TradeTable({ offers, item, pokemon }: { offers: Offer[]; item?: number; pokemon?: string }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("");
  const [area, setArea] = useState<Area>("普通区域商店");
  const [register, setRegister] = useState(false);
  const [day, setDay] = useShopDay();
  const list = !item && !pokemon;
  const traders = [...new Set(offers.map((row) => row.pokemon).filter(Boolean))];
  useEffect(() => {
    if (!list) return;
    const params = new URLSearchParams(window.location.search);
    const id = params.get("pokemon");
    if (id && offers.some((row) => row.pokemon === id)) setSelected(id);
    setQuery(params.get("item") ?? "");
  }, [list, offers]);
  const keyword = query.trim().toLowerCase();
  const rows = tradeRows(offers, pokemon || selected, area, day, register).filter(
    (row) => !keyword || String(row.item) === keyword || ItemDataById[row.item].name.toLowerCase().includes(keyword),
  );
  return (
    <section>
      <h2
        id="trading"
        className="scroll-mt-24"
      >
        {pokemon ? "专属交易" : "特长交易"}
      </h2>
      <div className={list ? "mx-auto max-w-6xl" : undefined}>
        {!!list && (
          <div className="mb-3 text-sm leading-relaxed text-gray-600 tabular-nums">
            宝可梦中心和友好商店最多 6 格，栖息地收银机没有金属格，最多 5 格。每次抽取 1 格专属商品、2 格共用商品和最多
            2 格家具。共用商品依次抽取，第二格排除第一格抽中的记录。家具排除当天已分配到商店货位的记录，剩余不足 2
            条时不抽取。
          </div>
        )}
        <div className="mb-3 flex flex-wrap gap-2 rounded-xl border border-purple-100 bg-gray-50 p-3 empty:hidden">
          {!!list && (
            <>
              <Select
                aria-label="交易宝可梦"
                className="w-full sm:w-52"
                showSearch={{ optionFilterProp: "label" }}
                options={[
                  { value: "", label: "全部交易宝可梦" },
                  ...traders.map((value) => ({ value, label: traderName(value) })),
                ]}
                value={selected}
                onChange={setSelected}
              />
              <Input
                aria-label="搜索交易道具"
                className="w-full sm:w-52"
                placeholder="道具名称或编号"
                allowClear
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <Select
                aria-label="交易地点"
                value={Number(register)}
                onChange={(value) => setRegister(!!value)}
                options={[
                  { value: 0, label: "宝可梦中心 / 友好商店" },
                  { value: 1, label: "栖息地收银机" },
                ]}
              />
            </>
          )}
          {offers.some((row) => row.furniture) && (
            <>
              <Select
                aria-label="家具来源"
                value={area}
                onChange={setArea}
                options={areas.map((value) => ({ value }))}
              />
              <ShopDaySelect
                day={day}
                onChange={setDay}
              />
            </>
          )}
        </div>
        <div className="mb-2 text-sm text-gray-600">
          按全部候选可选、商店开放 5 格计算。每行合并同一只宝可梦当天提供该道具的所有途径，价值按整份计算。
          {!!item && offers.some((row) => row.kind === "金属") && "金属仅在宝可梦中心和友好商店提供。"}
        </div>
        <Table<(typeof rows)[number]>
          {...TableCommonProps}
          className="guide-data-table"
          scroll={{ x: 680 }}
          sticky={list ? TableCommonProps.sticky : false}
          rowKey="key"
          dataSource={rows}
          pagination={list ? GuidePagination : false}
          locale={{ emptyText: "当前条件下没有可交易的商品" }}
          columns={[
            {
              title: "道具",
              hidden: !!item,
              render: (_, row) => (
                <ItemLink
                  id={row.item}
                  name={ItemDataById[row.item].name}
                />
              ),
            },
            {
              title: "交易宝可梦",
              hidden: !!pokemon,
              render: (_, row) =>
                row.owner ? (
                  <PokemonLink name={getPokemonFullName(PokemonDataById[row.owner])} />
                ) : row.others ? (
                  "其他交易宝可梦"
                ) : (
                  "全部交易宝可梦"
                ),
            },
            {
              title: "来源 · 数量 · 交易价值",
              width: 310,
              render: (_, row) => (
                <div className="grid gap-1 tabular-nums">
                  {row.sources.map((source) => (
                    <div
                      key={source.kind}
                      className="flex flex-wrap items-center gap-1"
                    >
                      <Tag color={source.pokemon ? "purple" : "blue"}>{source.kind}</Tag>
                      {!!source.dlc && <Tag color="gold">{source.dlc === 1 ? "冒泡泡" : "乐陶陶"}</Tag>}
                      {source.count > 1 && `× ${source.count}`} 价值 {source.value}
                      {row.sources.length > 1 && <span className="text-gray-500">{percent(source.chance)}</span>}
                    </div>
                  ))}
                </div>
              ),
            },
            {
              title: "当日出现",
              align: "right",
              width: 118,
              className: "tabular-nums",
              sorter: (left, right) => left.chance - right.chance,
              render: (_, row) => percent(row.chance),
            },
          ]}
        />
        {!list && (
          <GuideActions
            links={[
              item
                ? [`/trades?item=${item}#trading`, "查看交易地点与规则 →"]
                : [`/trades?pokemon=${pokemon}#trading`, "查看全部交易商品 →"],
            ]}
          />
        )}
      </div>
    </section>
  );
}
