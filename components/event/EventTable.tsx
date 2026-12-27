"use client";

import { Descriptions, Table, TableColumnsType, Tag } from "antd";

import { ItemDataById, PokemonDataByName } from "@/data";
import { Event } from "@/types";
import { Link, TableCommonProps, getPokemonFullId } from "@/utils";

import { ItemLink } from "../item/ItemLink";
import { PokemonIconWithName } from "../pokemon";

const parseDate = (dateStr: string) => {
  const [year, month, day] = dateStr.split("-").map((x) => parseInt(x, 10));
  const date = new Date(year, month - 1, day);
  return `${date.getFullYear()} 年 ${date.getMonth() + 1} 月 ${date.getDate()} 日`;
};

export const EventTableColumns: TableColumnsType<Event> = [
  {
    title: "名字",
    dataIndex: "name",
    render: (name: string, row) =>
      row.newsUrl ? (
        <Link
          href={row.newsUrl}
          target="_blank"
        >
          {name}
        </Link>
      ) : (
        name
      ),
  },
  {
    title: "图片",
    dataIndex: "imageUrl",
    render: (imageUrl: string, row) =>
      imageUrl ? (
        <img
          loading="lazy"
          src={imageUrl}
          alt={row.name}
          className="text-transparent"
          width={160}
          height={90}
        />
      ) : null,
  },
  {
    title: "举办时间",
    dataIndex: "dates",
    render: (dates: Event["dates"], event) => (
      <div className="flex flex-col items-center gap-2 text-center tabular-nums">
        {dates.length ? (
          <Tag color="green">正式公告</Tag>
        ) : (
          <>
            <Tag color="purple">游戏配置</Tag>
            <span>
              {event.phases[0].start} 至 {event.phases[0].end}
            </span>
            <div className="text-sm text-gray-600">{event.phases[0].condition}，正式日期以官方公告为准。</div>
          </>
        )}
        {dates.map(([start, end], i) => (
          <div key={i}>
            {parseDate(start)}～{parseDate(end)}
          </div>
        ))}
      </div>
    ),
  },
  {
    title: "宝可梦",
    dataIndex: "pokemon",
    render: (pokemon: Event["pokemon"]) => (
      <div className="flex flex-wrap gap-4 text-center">
        {pokemon.map((p) => (
          <PokemonIconWithName
            key={p}
            pokemon={PokemonDataByName[p]}
            link
          />
        ))}
      </div>
    ),
  },
];

interface IEventTableProps {
  data?: Event[];
}

export const EventTable = ({ data }: IEventTableProps) => (
  <Table<Event>
    {...TableCommonProps}
    rowKey={(row) => row.id}
    onRow={(event) => ({ id: `event-${event.id}` })}
    columns={EventTableColumns}
    expandable={{
      columnTitle: "奖励",
      expandedRowRender: (event) => (
        <div className="grid gap-2">
          <Link href={`/p/${getPokemonFullId(PokemonDataByName[event.pokemon[0]])}#特殊对话`}>
            查看{event.pokemon[0]}的活动对话
          </Link>
          {event.phases.map(({ material, start, end, condition, source }) => (
            <Descriptions
              key={material}
              size="small"
              bordered
              column={1}
              className="tabular-nums"
              items={[
                { label: "游戏配置", children: `${start} 至 ${end}${condition ? `，${condition}` : ""}` },
                {
                  label: "兑换材料",
                  children: (
                    <div className="flex flex-wrap items-center gap-2">
                      <ItemLink
                        id={material}
                        name={ItemDataById[material].name}
                      />
                      <span>{source}</span>
                    </div>
                  ),
                },
              ]}
            />
          ))}
          {!!event.acquisition && <div className="rounded-lg bg-purple-50 p-3">{event.acquisition}</div>}
          {event.party ? (
            <div className="rounded-lg border border-purple-100 bg-purple-50 p-3">
              <strong>派对奖励</strong>
              <div className="mt-1 text-sm leading-relaxed">
                参加活动后，信使鸟会送你
                <ItemLink
                  id={event.party.pot}
                  name={ItemDataById[event.party.pot].name}
                />
                。放入
                <ItemLink
                  id={event.party.material}
                  name={ItemDataById[event.party.material].name}
                />
                即可准备派对料理。派对蛋糕完成时，若信使鸟参加了派对，可以领取
                <ItemLink
                  id={event.party.reward}
                  name={ItemDataById[event.party.reward].name}
                />
                。前后两期合计只能领取一次。
              </div>
            </div>
          ) : null}
          {event.exchanges.map(({ material, cost, item, quantity }) => (
            <div
              key={`${material}-${item}`}
              className="border-b border-gray-100 py-1 last:border-0"
            >
              <ItemLink
                id={material}
                name={ItemDataById[material].name}
                count={cost > 1 ? cost : undefined}
              />
              {" → "}
              <ItemLink
                id={item}
                name={ItemDataById[item].name}
                count={quantity > 1 ? quantity : undefined}
              />
            </div>
          ))}
        </div>
      ),
    }}
    dataSource={data}
    pagination={false}
  />
);
