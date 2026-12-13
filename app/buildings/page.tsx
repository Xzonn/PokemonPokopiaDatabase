import { Grid, Input, Select, Table, type TableColumnsType, Tag } from "antd";
import { useState } from "react";

import { ItemLink } from "@/components/item/ItemLink";
import { PokemonLink } from "@/components/pokemon/PokemonLink";
import { GuideIntro, GuidePagination, RelatedGuides } from "@/components/site/GuideTable";
import { SpecialityLink } from "@/components/speciality/SpecialityLink";
import { type Building, Buildings } from "@/data/building";
import { ItemDataById } from "@/data/item";
import { Link, TableCommonProps } from "@/utils";

import { withPageTheme } from "../layout";

const categories = [...new Set(Buildings.map((row) => row.category))];
const specialties = [
  ...new Set(Buildings.flatMap((row) => [...row.skills, ...row.waterSkills].map(({ name }) => name))),
];

function Materials({ materials }: Pick<Building, "materials">) {
  return (
    <div className="grid gap-1 tabular-nums">
      {materials.map(({ id, count }) => (
        <div key={id}>
          <ItemLink
            id={id}
            name={ItemDataById[id].name}
            count={count > 1 ? count : undefined}
          />
        </div>
      ))}
    </div>
  );
}

function Skills({ skills }: Pick<Building, "skills">) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      {skills.map(({ name, count }) => (
        <span key={name}>
          <SpecialityLink name={name} />
          {count > 1 && ` × ${count}`}
        </span>
      ))}
    </div>
  );
}

function BuildingsPage() {
  const { md } = Grid.useBreakpoint();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>();
  const [skill, setSkill] = useState<string>();
  const keyword = query.trim().toLowerCase();
  const matches = Buildings.filter((row) => {
    if (category && category !== row.category) return false;
    if (skill && ![...row.skills, ...row.waterSkills].some(({ name }) => name === skill)) return false;
    const items = [...row.kits, ...row.materials.map(({ id }) => id)];
    return [row.name, ...row.pokemon, ...items.map((id) => ItemDataById[id].name)].some((name) =>
      name.toLowerCase().includes(keyword),
    );
  });
  const columns: TableColumnsType<Building> = [
    {
      title: "建筑与套组",
      width: md ? "38%" : "48%",
      render: (_, row) => (
        <div className="grid gap-1.5">
          <div className="flex flex-wrap items-center gap-2 font-semibold">
            {row.product ? (
              <ItemLink
                id={row.product}
                name={row.name}
              />
            ) : (
              row.name
            )}
            <Tag color="purple">{row.category}</Tag>
          </div>
          {row.kits.map((id) => (
            <ItemLink
              key={id}
              id={id}
              name={ItemDataById[id].name}
            />
          ))}
          <div className="text-xs leading-relaxed text-gray-600">{row.description}</div>
        </div>
      ),
    },
    {
      title: "建造材料",
      responsive: ["md"],
      width: "26%",
      render: (_, row) => <Materials materials={row.materials} />,
    },
    {
      title: md ? "工期与宝可梦" : "工期与建造条件",
      sorter: (a, b) => a.minutes - b.minutes,
      render: (_, row) => (
        <div className="grid gap-2 tabular-nums">
          <div className="flex flex-wrap gap-1.5">
            <Tag color="gold">{row.duration}</Tag>
            <Tag color="blue">需要 {row.total} 只</Tag>
            {row.residents > 0 && <Tag color="green">可入住 {row.residents} 只</Tag>}
          </div>
          {!md && <Materials materials={row.materials} />}
          {row.skills.length > 0 && (
            <div>
              {row.waterSkills.length > 0 && <div className="text-xs text-gray-500">陆地</div>}
              <Skills skills={row.skills} />
            </div>
          )}
          {row.waterSkills.length > 0 && (
            <div>
              <div className="text-xs text-gray-500">水中</div>
              <Skills skills={row.waterSkills} />
            </div>
          )}
          {row.pokemon.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-gray-500">指定成员</span>
              {row.pokemon.map((name) => (
                <PokemonLink
                  key={name}
                  name={name}
                />
              ))}
            </div>
          )}
        </div>
      ),
    },
  ];
  return (
    <>
      <GuideIntro title="建筑与建筑套组一览">
        放置套组后，备齐材料并邀请宝可梦一起建造。所需总数包含具备指定特长的宝可梦。陆地和水中的特长要求不同时，表中会分别列出。
        <div className="mt-3 text-center">
          <Link
            href="/recipe-list"
            className="inline-block rounded-full border border-purple-200 bg-white px-4 py-1.5 font-semibold hover:bg-purple-50"
          >
            查看材料单一览 →
          </Link>
        </div>
      </GuideIntro>
      <section>
        <div className="mx-auto max-w-6xl">
          <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-purple-100 bg-gray-50 p-3">
            <Input
              aria-label="搜索建筑、套组、材料或指定宝可梦"
              placeholder="搜索建筑、套组、材料或指定宝可梦"
              className="sm:max-w-80"
              value={query}
              allowClear
              onChange={(event) => setQuery(event.target.value)}
            />
            <Select
              aria-label="建筑分类"
              placeholder="全部分类"
              className="min-w-32 flex-1 sm:max-w-44"
              options={categories.map((value) => ({ value }))}
              value={category}
              allowClear
              onChange={setCategory}
            />
            <Select
              aria-label="所需特长"
              placeholder="全部特长"
              className="min-w-32 flex-1 sm:max-w-44"
              options={specialties.map((value) => ({ value }))}
              value={skill}
              allowClear
              onChange={setSkill}
            />
            <Tag color="purple">共 {matches.length} 项</Tag>
          </div>
          <Table
            {...TableCommonProps}
            className="guide-data-table"
            rowKey="id"
            columns={columns}
            dataSource={matches}
            pagination={GuidePagination}
            onRow={(row) => ({ id: `building-${row.id}`, className: "target:bg-purple-50" })}
          />
        </div>
      </section>
      <RelatedGuides paths={["/recipe-list", "/specialties", "/shop-list", "/ranks"]} />
    </>
  );
}

export default withPageTheme(BuildingsPage);
