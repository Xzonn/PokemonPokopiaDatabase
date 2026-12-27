import { Input, Select, Table, type TableColumnsType, Tag } from "antd";
import { useState } from "react";

import { ItemLink } from "@/components/item/ItemLink";
import { RecipeMaterials } from "@/components/item/ItemRecipes";
import { GuideIntro, RelatedGuides, useAnchoredPagination } from "@/components/site/GuideTable";
import { ItemDataById } from "@/data/item";
import { Cooking, CookingSummary, ItemRecipes } from "@/data/item-recipe";
import { TableCommonProps } from "@/utils/consts";

import { withPageTheme } from "../layout";

const recipes = Map.groupBy(
  ItemRecipes.filter((recipe) => recipe.method === 1),
  (recipe) => recipe.item,
);
const flavorColors: Record<string, string> = {
  甜甜的: "magenta",
  酸酸的: "green",
  辣辣的: "volcano",
  苦苦的: "gold",
  涩涩的: "purple",
  味道普通的: "default",
};
const dishes = Cooking.map((dish) => {
  const { id } = dish;
  const preparations = recipes.get(id)!;
  const ingredients = [
    ...new Set(
      preparations.flatMap(({ materials }) => materials.map(({ id }) => (id ? ItemDataById[id].name : "任意追加食材"))),
    ),
  ];
  const skills = preparations.map(({ cooking }) => cooking!.skill).filter(Boolean);
  return { ...dish, dish: ItemDataById[id], preparations, ingredients, skills };
});
const tools = [...new Set(dishes.map(({ tool }) => tool))];
const flavors = [...new Set(dishes.map(({ flavor }) => flavor))];
const firstByTool = new Map(tools.map((tool) => [tool, dishes.find((dish) => dish.tool === tool)!.id]));
const columns: TableColumnsType<(typeof dishes)[number]> = [
  {
    title: "料理",
    width: "46%",
    render: (_, row) => (
      <div className="space-y-1">
        <strong>
          <ItemLink
            id={row.id}
            name={row.dish.name}
          />
        </strong>
        <div
          id={firstByTool.get(row.tool) === row.id ? ItemDataById[row.tool].name : undefined}
          className="flex scroll-mt-24 flex-wrap items-center gap-1"
        >
          <ItemLink
            id={row.tool}
            name={ItemDataById[row.tool].name}
          />
          <Tag color={flavorColors[row.flavor]}>{row.flavor}</Tag>
        </div>
        <div className="text-sm text-gray-600">{row.dish.description}</div>
        <div className="flex flex-wrap items-center gap-1.5 tabular-nums">
          <Tag color="green">回复 {row.pp.toLocaleString("zh-CN")} PP</Tag>
          <Tag color={row.minutes ? "blue" : "purple"}>
            {row.minutes ? `冲浪 ${row.minutes} 分钟` : `${row.boost}${row.move} ${row.uses} 次`}
          </Tag>
        </div>
      </div>
    ),
  },
  {
    title: "制作材料",
    render: (_, row) => (
      <div className="grid gap-1">
        {row.preparations.map((preparation) => (
          <div
            key={preparation.recipe}
            className="rounded-md bg-gray-50 px-2 py-1"
          >
            <RecipeMaterials {...preparation} />
          </div>
        ))}
      </div>
    ),
  },
];

function CookingPage() {
  const [tool, setTool] = useState<number>();
  const [flavor, setFlavor] = useState<string>();
  const [query, setQuery] = useState("");
  const { pagination, resetPage } = useAnchoredPagination(
    (anchor) =>
      dishes.findIndex(
        (row) =>
          `dish-${row.id}` === anchor ||
          (firstByTool.get(row.tool) === row.id && ItemDataById[row.tool].name === anchor),
      ),
    () => {
      setTool(undefined);
      setFlavor(undefined);
      setQuery("");
    },
  );
  const keyword = query.trim().toLowerCase();
  const matches = dishes.filter(
    (row) =>
      (tool === undefined || tool === row.tool) &&
      (!flavor || flavor === row.flavor) &&
      [row.dish.name, row.boost + row.move, ...row.ingredients, ...row.skills].some((name) =>
        name.toLowerCase().includes(keyword),
      ),
  );

  return (
    <>
      <GuideIntro title="料理一览">
        使用对应厨具搭配食材即可制作料理。同一道料理有多种做法时，每种配方各列一行。
        <div className="mt-1 tabular-nums">{CookingSummary}</div>
      </GuideIntro>
      <section>
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap gap-2 rounded-xl border border-purple-100 bg-gray-50 p-3">
            <Input
              aria-label="搜索料理、食材、特长或招式"
              placeholder="搜索料理、食材、特长或招式"
              className="w-full sm:max-w-64"
              allowClear
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                resetPage();
              }}
            />
            <Select
              aria-label="厨具"
              placeholder="全部厨具"
              className="min-w-32"
              allowClear
              value={tool}
              onChange={(value) => {
                setTool(value);
                resetPage();
              }}
              options={tools.map((value) => ({ value, label: ItemDataById[value].name }))}
            />
            <Select
              aria-label="口味"
              placeholder="全部口味"
              className="min-w-32"
              allowClear
              value={flavor}
              onChange={(value) => {
                setFlavor(value);
                resetPage();
              }}
              options={flavors.map((value) => ({ value }))}
            />
          </div>
          <Table<(typeof dishes)[number]>
            {...TableCommonProps}
            className="guide-data-table"
            scroll={{ x: 350 }}
            rowKey="id"
            columns={columns}
            dataSource={matches}
            pagination={pagination}
            onRow={(row) => ({ id: `dish-${row.id}`, className: "scroll-mt-24 target:bg-purple-50" })}
          />
        </div>
      </section>
      <RelatedGuides paths={["/ditto-moves", "/preferences", "/activities", "/item-list"]} />
    </>
  );
}

export default withPageTheme(CookingPage);
