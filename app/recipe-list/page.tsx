import { Empty, Grid, Input, Select, Table, type TableColumnsType, Tag } from "antd";
import { useState } from "react";

import { ItemLink } from "@/components/item/ItemLink";
import { RecipeMethod } from "@/components/item/ItemRecipes";
import { GuideIntro, GuidePagination, RelatedGuides } from "@/components/site/GuideTable";
import { ItemDataById } from "@/data/item";
import { RecipeEntries, RecipeSources } from "@/data/recipe-source";
import { Link, TableCommonProps } from "@/utils";

import { withPageTheme } from "../layout";

const entries = RecipeEntries.map(({ id, products }) => ({
  id,
  name: ItemDataById[id].name,
  category: products.length > 1 ? "材料单套组" : ItemDataById[products[0].item].category || "其他",
  products,
  sources: RecipeSources.get(id) ?? [],
}));
const categories = [...new Set(entries.map((entry) => entry.category))];
const methods = [...new Set(entries.flatMap((entry) => entry.sources.map((source) => source.method)))];

type Entry = (typeof entries)[number];

function Products({ products }: Pick<Entry, "products">) {
  return (
    <div className="space-y-1">
      {products.map(({ recipe, item, quantity }) => (
        <div key={recipe}>
          <ItemLink
            id={item}
            name={ItemDataById[item].name}
            count={quantity > 1 ? quantity : undefined}
          />
        </div>
      ))}
    </div>
  );
}

function RecipeListPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>();
  const [method, setMethod] = useState<string>();
  const compact = Grid.useBreakpoint().md === false;
  const columns: TableColumnsType<Entry> = [
    {
      title: compact ? "材料单与成品" : "材料单",
      width: compact ? "41%" : "22%",
      render: (_, { id, name, category, products }) => (
        <div className="space-y-1">
          <ItemLink
            id={id}
            name={name}
          />
          {compact ? (
            <>
              <div>
                <Tag color="blue">{category}</Tag>
              </div>
              <div className="border-t border-gray-100 pt-1 text-xs text-gray-500">可学会的配方</div>
              <Products products={products} />
            </>
          ) : null}
        </div>
      ),
    },
    {
      title: "成品类别",
      hidden: compact,
      width: 108,
      align: "center",
      render: (_, { category }) => <Tag color="blue">{category}</Tag>,
    },
    {
      title: "可学会的配方",
      hidden: compact,
      width: "24%",
      render: (_, { products }) => <Products products={products} />,
    },
    {
      title: "解锁方式",
      render: (_, { id, sources }) =>
        sources.length ? (
          <div className="space-y-2">
            {sources.map(({ method, href, detail, options }) => (
              <div
                key={`${method}-${detail}`}
                className="flex flex-col items-start gap-1 lg:flex-row lg:gap-2"
              >
                <RecipeMethod method={method} />
                {href || options.length ? (
                  <Link href={href || `/i/${id}#配方解锁方式`}>{detail}</Link>
                ) : (
                  detail && <span className="text-gray-600">{detail}</span>
                )}
              </div>
            ))}
          </div>
        ) : (
          "—"
        ),
    },
  ];

  const keyword = query.trim().toLowerCase();
  const matches = entries.filter(
    (entry) =>
      (!category || entry.category === category) &&
      (!method || entry.sources.some((source) => source.method === method)) &&
      (entry.name.toLowerCase().includes(keyword) ||
        entry.products.some(({ item }) => ItemDataById[item].name.toLowerCase().includes(keyword))),
  );
  const groups = Map.groupBy(matches, (entry) => entry.category);

  return (
    <>
      <GuideIntro title="材料单一览">
        按材料单或成品名称查找配方，查看解锁条件。点击成品可查看制作所需的材料。
        <Link
          className="ml-2 font-semibold"
          href="/item-list"
        >
          返回道具一览
        </Link>
        <div className="mt-3 text-center">
          <Link
            href="/buildings"
            className="inline-block rounded-full border border-purple-200 bg-white px-4 py-1.5 font-semibold hover:bg-purple-50"
          >
            查看建筑与建筑套组 →
          </Link>
        </div>
      </GuideIntro>
      <section>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 rounded-xl border border-purple-100 bg-gray-50 p-3">
          <Input
            aria-label="搜索材料单或成品名称"
            placeholder="搜索材料单或成品名称"
            className="sm:max-w-80"
            allowClear
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <Select
            aria-label="成品类别"
            placeholder="全部成品类别"
            className="w-full sm:w-44"
            allowClear
            options={categories.map((value) => ({ value, label: value }))}
            value={category}
            onChange={setCategory}
          />
          <Select
            aria-label="解锁方式"
            placeholder="全部解锁方式"
            className="w-full sm:w-52"
            allowClear
            options={methods.map((value) => ({ value, label: value }))}
            value={method}
            onChange={setMethod}
          />
          <Tag color="purple">共 {matches.length} 张</Tag>
        </div>
        {!matches.length && <Empty description="没有符合条件的材料单" />}
      </section>
      {Array.from(groups, ([name, books]) => (
        <section key={name}>
          <div className="guide-heading">
            <h2
              id={name}
              className="scroll-mt-24"
            >
              {name}
            </h2>
            <Tag color="purple">{books.length} 张</Tag>
          </div>
          <div className="mx-auto max-w-6xl">
            <Table
              {...TableCommonProps}
              className="guide-data-table"
              scroll={{ ...TableCommonProps.scroll, x: "100%" }}
              rowKey="id"
              columns={columns}
              dataSource={books}
              pagination={GuidePagination}
            />
          </div>
        </section>
      ))}
      <RelatedGuides paths={["/item-list", "/buildings", "/shop-list", "/water-rewards"]} />
    </>
  );
}

export default withPageTheme(RecipeListPage);
