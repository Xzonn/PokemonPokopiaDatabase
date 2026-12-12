"use client";

import { Table, TableColumnsType, TableProps } from "antd";

import { PokemonDataByName } from "@/data";
import { Habitat } from "@/types";
import { TableCommonProps, renderId } from "@/utils";

import { HabitatCell } from "./HabitatCell";
import { ItemLink } from "../item";
import { PokemonIconWithName } from "../pokemon";

export const HabitatTableColumns: TableColumnsType<Habitat> = [
  {
    title: "编号",
    dataIndex: "index",
    render: (index: number) => renderId(index),
  },
  {
    title: "名字",
    dataIndex: "name",
    render: (_, row) => <HabitatCell habitat={row} />,
  },
  {
    title: "宝可梦",
    dataIndex: "pokemon",
    render: (pokemon: Habitat["pokemon"]) => (
      <div className="flex flex-wrap gap-4 text-center">
        {pokemon.map((p) => (
          <PokemonIconWithName
            key={p.form}
            pokemon={PokemonDataByName[p.form]}
            link
          />
        ))}
      </div>
    ),
  },
  {
    title: "详情",
    dataIndex: "detail",
    render: (detail: Habitat["detail"]) =>
      detail.map((d, i) => (
        <div key={i}>
          {!!d.alternative && "或 "}
          <ItemLink
            name={d.name}
            count={d.count}
            id={d.itemId}
            categoryId={d.categoryId}
          />
        </div>
      )),
  },
];

interface IHabitatTableProps extends Pick<TableProps<Habitat>, "scroll" | "sticky"> {
  data?: Habitat[];
}

export const HabitatTable = ({
  data,
  scroll = TableCommonProps.scroll,
  sticky = TableCommonProps.sticky,
}: IHabitatTableProps) => (
  <Table<Habitat>
    {...TableCommonProps}
    scroll={scroll}
    sticky={sticky}
    rowKey={(row) => row.id}
    columns={HabitatTableColumns}
    dataSource={data}
    pagination={false}
  />
);
