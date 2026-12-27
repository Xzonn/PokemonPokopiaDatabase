import { Table } from "antd";

import { ItemDataById } from "@/data";
import { TableCommonProps } from "@/utils";

import { PokemonLink } from "./PokemonLink";
import { ItemLink } from "../item/ItemLink";
import { GuidePagination } from "../site/GuideTable";

type Parts = { name: string; note: string }[];
export type AccessoryGroup = { parts: Parts; items: number[] };
export type Wearer = { parts: Parts; pokemon: string };

const partColumns = [
  {
    title: "佩戴部位",
    dataIndex: "parts",
    width: "30%",
    render: (parts: Parts) => (
      <div className="space-y-1">
        {parts.map(({ name, note }, index) => (
          <div key={index}>
            {name}
            {!!note && <div className="text-xs text-gray-500">推测位于{note}</div>}
          </div>
        ))}
      </div>
    ),
  },
  {
    title: "可同时佩戴",
    dataIndex: "parts",
    key: "capacity",
    width: 112,
    className: "whitespace-nowrap tabular-nums",
    render: (parts: Parts) => `${parts.length} 件`,
  },
];

export function PokemonAccessories({ groups }: { groups: AccessoryGroup[] }) {
  return (
    <section>
      <h2 id="饰品佩戴">饰品佩戴</h2>
      <div className="mb-3 text-sm text-gray-600">
        每个位置只能佩戴一件饰品。不同类别的饰品共用同一位置时，也只能任选一件。
      </div>
      <Table<AccessoryGroup>
        {...TableCommonProps}
        className="guide-data-table"
        sticky={false}
        scroll={{ x: "100%" }}
        pagination={false}
        rowKey={(group) => group.items[0]}
        dataSource={groups}
        columns={[
          ...partColumns,
          {
            title: "可佩戴的饰品",
            render: (_, group) => (
              <div className="guide-grid">
                {group.items.map((id) => (
                  <ItemLink
                    key={id}
                    id={id}
                    name={ItemDataById[id].name}
                  />
                ))}
              </div>
            ),
          },
        ]}
      />
    </section>
  );
}

export function AccessoryWearers({ wearers }: { wearers: Wearer[] }) {
  return (
    <section>
      <h2 id="适用宝可梦">适用宝可梦</h2>
      <Table<Wearer>
        {...TableCommonProps}
        className="guide-data-table"
        scroll={{ x: "100%" }}
        pagination={GuidePagination}
        rowKey="pokemon"
        dataSource={wearers}
        columns={[{ title: "宝可梦", render: (_, row) => <PokemonLink name={row.pokemon} /> }, ...partColumns]}
      />
    </section>
  );
}
