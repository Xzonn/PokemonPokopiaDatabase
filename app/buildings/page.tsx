import { Descriptions, Grid, Input, Select, Table, type TableColumnsType, Tag } from "antd";
import { useState } from "react";

import { BuildingContents } from "@/components/item/BuildingContents";
import { ItemLink } from "@/components/item/ItemLink";
import { PokemonLink } from "@/components/pokemon/PokemonLink";
import { GuideIntro, GuidePagination, RelatedGuides } from "@/components/site/GuideTable";
import { SpecialityLink } from "@/components/speciality/SpecialityLink";
import type { Building, SpecialConstruction } from "@/data/building";
import { ItemDataById } from "@/data/item";
import { DescriptionsCommonProps1, Link, TableCommonProps } from "@/utils";

import { withPageTheme } from "../layout";

interface Props {
  buildings: Building[];
  special: typeof SpecialConstruction;
}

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

function ConstructionNotes({ buildings, special }: Props) {
  const { floors, murals, relocation, parties, days, daily, reset } = special;
  const mural = murals[0];
  return (
    <section>
      <h2 id="特殊施工">特殊施工与派对料理</h2>
      <div className="mx-auto max-w-6xl tabular-nums">
        <Descriptions {...DescriptionsCommonProps1}>
          <Descriptions.Item label="空岛大楼">
            <div className="grid gap-2">
              {floors.map((floor) => (
                <div key={floor.id}>
                  <Link href={`/wishes#wish-${floor.wish}`}>{ItemDataById[floor.id].name}</Link>
                  {floor.trigger ? (
                    <span>
                      ：<Link href={`/wishes#wish-${floor.trigger}`}>{floor.condition}</Link>
                      套组出现在（{floor.coords}）。
                    </span>
                  ) : (
                    <span>：{floor.condition}后出现在现场。</span>
                  )}
                </div>
              ))}
            </div>
          </Descriptions.Item>
          <Descriptions.Item label="谜之壁画">
            在{mural.town}（{mural.coords}）或{murals[1].town}的壁画前放置
            <ItemLink
              id={mural.kit}
              name={ItemDataById[mural.kit].name}
            />
            ，让擅长
            <SpecialityLink name={mural.skill} />
            的宝可梦带队拆除，取回
            <ItemLink
              id={mural.result}
              name={ItemDataById[mural.result].name}
            />
            。重建后需要重新镶嵌全部碎片。
          </Descriptions.Item>
          <Descriptions.Item label="搬迁与重建">
            在待搬迁的建筑前放置
            <ItemLink
              id={relocation.kit}
              name={ItemDataById[relocation.kit].name}
            />
            ，召集宝可梦并让擅长
            <SpecialityLink name={relocation.skill} />
            的宝可梦带队。{relocation.excluded}
            不适用。准备完成后取回
            <ItemLink
              id={relocation.ready}
              name={ItemDataById[relocation.ready].name}
            />
            ，在目的地摆放并重建。准备完成前取回的是
            <ItemLink
              id={relocation.pending}
              name={ItemDataById[relocation.pending].name}
            />
            。宝可梦中心使用各城镇对应的重建套组。
          </Descriptions.Item>
          <Descriptions.Item label="派对料理">
            <div className="grid gap-3">
              {parties.map((party) => {
                const plan = buildings.find(({ id }) => id === party.building)!;
                return (
                  <div key={party.id}>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`#building-${plan.id}`}>{plan.name}</Link>
                      <Tag color="blue">{plan.total} 只宝可梦</Tag>
                      <Tag color="gold">{plan.duration}</Tag>
                      {party.mood > 0 && <Tag color="purple">气氛 {party.mood} 分</Tag>}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <ItemLink
                        id={plan.kits[0]}
                        name={ItemDataById[plan.kits[0]].name}
                      />
                      {plan.materials.map(({ id, count }) => (
                        <div key={id}>
                          <ItemLink
                            id={id}
                            name={ItemDataById[id].name}
                            count={count > 1 ? count : undefined}
                          />
                        </div>
                      ))}
                    </div>
                    由擅长
                    <SpecialityLink name={party.skill} />的
                    {party.leader ? <PokemonLink name={party.leader} /> : "宝可梦"}带队，完成后可取用
                    <ItemLink
                      id={party.id}
                      name={ItemDataById[party.id].name}
                    />
                    。
                  </div>
                );
              })}
              <div>
                料理持续 {days} 天。两种料理每天共用 {daily} 次取用机会，成功领取后扣除，每天 {reset} 重置。
              </div>
            </div>
          </Descriptions.Item>
        </Descriptions>
      </div>
    </section>
  );
}

function BuildingsPage({ buildings, special }: Props) {
  const { md } = Grid.useBreakpoint();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>();
  const [skill, setSkill] = useState<string>();
  const keyword = query.trim().toLowerCase();
  const categories = [...new Set(buildings.map((row) => row.category))];
  const specialties = [
    ...new Set(buildings.flatMap((row) => [...row.skills, ...row.waterSkills].map(({ name }) => name))),
  ];
  const matches = buildings.filter((row) => {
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
        <div className="grid gap-1.5 tabular-nums">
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
          <div className="text-sm">
            {row.size} 格 · 占地 {row.area} 格
          </div>
          {!!row.contents && <span className="text-xs text-purple-700">可展开查看摆设、地形与破坏所得</span>}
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
            {row.artisan > 0 && <Tag color="purple">工匠带队 {row.artisan} 分钟</Tag>}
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
        尺寸按默认朝向的长 × 宽 × 高显示。
        <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
          <Link href="#特殊施工">特殊施工与派对料理</Link>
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
            expandable={{
              rowExpandable: (row) => !!row.contents,
              expandedRowRender: (row) => <BuildingContents rows={row.contents!} />,
            }}
            pagination={GuidePagination}
            onRow={(row) => ({ id: `building-${row.id}`, className: "target:bg-purple-50" })}
          />
        </div>
      </section>
      <ConstructionNotes
        buildings={buildings}
        special={special}
      />
      <RelatedGuides paths={["/recipe-list", "/specialties", "/shop-list", "/ranks"]} />
    </>
  );
}

export default withPageTheme(BuildingsPage);
