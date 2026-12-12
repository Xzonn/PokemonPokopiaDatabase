import { Checkbox, Input, Table, type TableColumnsType, Tag } from "antd";
import { Fragment, useState } from "react";

import { ItemLink } from "@/components/item/ItemLink";
import { PokemonLink } from "@/components/pokemon/PokemonLink";
import { GuideIntro, PhotoGuideLinks, RelatedGuides } from "@/components/site/GuideTable";
import { BestMoments } from "@/data/best-moment";
import { ItemDataById } from "@/data/item";
import { PokemonDataById } from "@/data/pokemon";
import { PhotoIcon, TableCommonProps, getPokemonFullName } from "@/utils";

import { withPageTheme } from "../layout";

const columns: TableColumnsType<(typeof BestMoments)[number]> = [
  {
    title: "最佳瞬间",
    width: "21%",
    render: (_, row) => <strong>{row.name}</strong>,
  },
  {
    title: "拍摄条件",
    render: (_, row) => (
      <div className="space-y-2">
        <div>{row.requirement}</div>
        <div className="flex flex-wrap items-center gap-2">
          <Tag
            className="m-0"
            color="purple"
          >
            {row.count ? `${row.count} 只宝可梦` : "任选一组"}
          </Tag>
          {!!row.partial && <Tag className="m-0">部分动作的候选</Tag>}
          {row.groups.map((group) => (
            <span
              key={group.join(",")}
              className="rounded-lg border border-purple-100 bg-purple-50 px-2 py-0.5"
            >
              {group.map((id, index) => (
                <Fragment key={id}>
                  {index > 0 && " ＋ "}
                  <PokemonLink name={getPokemonFullName(PokemonDataById[id])} />
                </Fragment>
              ))}
            </span>
          ))}
        </div>
        {row.materials.map(({ type, items }) => (
          <div
            key={type}
            className="flex flex-wrap items-center gap-2 border-t border-gray-100 pt-2"
          >
            <Tag
              className="m-0"
              color="blue"
            >
              {type}
              {items.length > 1 && " · 任选其一"}
            </Tag>
            {items.map((id) => (
              <ItemLink
                key={id}
                id={id}
                name={ItemDataById[id].name}
              />
            ))}
          </div>
        ))}
      </div>
    ),
  },
  {
    title: "相框奖励",
    width: "22%",
    align: "center",
    render: (_, row) =>
      row.frame ? (
        <div className="flex flex-col items-center gap-1">
          <PhotoIcon
            icon={row.icon}
            size={52}
          />
          <span className="text-purple-800">{row.frame}</span>
        </div>
      ) : (
        "—"
      ),
  },
];

function BestMomentsPage() {
  const [query, setQuery] = useState("");
  const [frames, setFrames] = useState(false);
  const keyword = query.trim().toLowerCase();
  const matches = BestMoments.filter(
    (row) =>
      (!frames || row.frame) &&
      [
        row.name,
        row.frame,
        row.requirement,
        ...row.groups.flat().map((id) => {
          const pokemon = PokemonDataById[id];
          return pokemon.name + pokemon.formName;
        }),
        ...row.materials.flatMap(({ items }) => items.map((id) => ItemDataById[id].name)),
      ].some((value) => value.toLowerCase().includes(keyword)),
  );
  return (
    <>
      <GuideIntro title="最佳瞬间">
        拍下宝可梦的特定动作，记录最佳瞬间。列出多组宝可梦时，拍到其中一组即可。
        <PhotoGuideLinks />
      </GuideIntro>
      <section>
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-purple-100 bg-gray-50 p-3">
            <Input
              aria-label="搜索最佳瞬间、宝可梦、道具或相框"
              placeholder="搜索最佳瞬间、宝可梦、道具或相框"
              className="sm:max-w-80"
              allowClear
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <Checkbox
              checked={frames}
              onChange={(event) => setFrames(event.target.checked)}
            >
              仅显示有相框奖励的瞬间
            </Checkbox>
            <Tag color="purple">共 {matches.length} 个</Tag>
          </div>
          <Table
            {...TableCommonProps}
            className="guide-data-table"
            scroll={{ x: 360 }}
            rowKey="id"
            columns={columns}
            dataSource={matches}
            pagination={false}
            onRow={(row) => ({ id: `moment-${row.id}`, className: "scroll-mt-24 target:bg-purple-50" })}
          />
        </div>
      </section>
      <RelatedGuides paths={["/photo-styles", "/trends", "/wishes", "/pokemon-list"]} />
    </>
  );
}

export default withPageTheme(BestMomentsPage);
