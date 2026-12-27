import { Input, Select, Table, Tag } from "antd";
import { useState } from "react";

import { ItemLink } from "@/components/item";
import { GuideIntro, GuidePagination, RelatedGuides } from "@/components/site/GuideTable";
import { ItemData, ItemDataById } from "@/data/item";
import { ItemCollectionBooks, ItemSearchBlocks } from "@/data/item-collection";
import { ItemInteractions } from "@/data/item-interaction";
import { Link, TableCommonProps } from "@/utils";

import { withPageTheme } from "../layout";

const collection = ItemCollectionBooks.flatMap(({ name, ids }) =>
  ids.map((id) => ({ ...ItemDataById[id], book: name, searchable: !ItemSearchBlocks.has(id) })),
);
const collected = new Set(collection.map((item) => item.id));
const items = [
  ...collection,
  ...ItemData.filter((item) => !collected.has(item.id)).map((item) => ({ ...item, book: "", searchable: undefined })),
];

function ItemList() {
  const [book, setBook] = useState("全部收藏");
  const [category, setCategory] = useState<string>();
  const [status, setStatus] = useState<string>();
  const [interaction, setInteraction] = useState<string>();
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const entries =
    book === "全部道具" ? items : book === "全部收藏" ? collection : collection.filter((item) => item.book === book);
  const categories = [...new Set(entries.map((item) => item.category).filter(Boolean))];
  const keyword = query.trim().toLowerCase();
  const matches = entries.filter(
    (item) =>
      (!category || category === item.category) &&
      (!status || item.searchable === (status === "supported")) &&
      (!interaction ||
        ItemInteractions.get(item.id)?.some(
          ({ label, effects }) => label === interaction || effects.includes(interaction),
        )) &&
      (!keyword ||
        [item.name, item.japanese, item.english, String(item.id)].some((name) => name.toLowerCase().includes(keyword))),
  );

  return (
    <>
      <GuideIntro title="道具一览">
        按收藏和分类筛选，支持中、日、英文名称和编号搜索。选择“全部道具”可查看收藏以外的道具。
        <div className="mt-2">
          <Link
            href="/item-search"
            className="inline-flex rounded-full border border-purple-200 bg-white px-4 py-1.5 font-semibold hover:bg-purple-50"
          >
            物品搜索支持表 →
          </Link>
        </div>
      </GuideIntro>
      <section>
        <div className="mx-auto max-w-6xl">
          <div className="mb-4 grid grid-cols-2 gap-2 rounded-xl border border-purple-100 bg-gray-50 p-3 sm:flex sm:flex-wrap">
            <Select
              aria-label="收藏"
              className="min-w-0 sm:w-44"
              value={book}
              options={["全部收藏", ...ItemCollectionBooks.map(({ name }) => name), "全部道具"].map((value) => ({
                value,
              }))}
              onChange={(value) => {
                setBook(value);
                setCategory(undefined);
                setPage(1);
              }}
            />
            <Select
              aria-label="分类"
              className="min-w-0 sm:w-36"
              placeholder="全部分类"
              allowClear
              value={category}
              onChange={(value) => {
                setCategory(value);
                setPage(1);
              }}
              options={categories.map((value) => ({ value }))}
            />
            <Select
              aria-label="物品搜索"
              className="min-w-0 sm:w-40"
              placeholder="物品搜索"
              allowClear
              value={status}
              options={[
                { value: "supported", label: "支持搜索" },
                { value: "blocked", label: "不支持搜索" },
              ]}
              onChange={(value) => {
                setStatus(value);
                setPage(1);
              }}
            />
            <Select
              aria-label="互动属性"
              className="min-w-0 sm:w-40"
              placeholder="互动属性"
              allowClear
              value={interaction}
              options={[
                { value: "可直接通电" },
                { value: "其他用电设施" },
                { value: "发电设备" },
                { value: "输电与充电设备" },
                { value: "点火方式", label: "可点火" },
                { value: "环境影响" },
                { value: "佩戴部位", label: "饰品" },
              ]}
              onChange={(value) => {
                setInteraction(value);
                setPage(1);
              }}
            />
            <Input
              aria-label="搜索道具"
              placeholder="名称或编号"
              allowClear
              className="col-span-2 min-w-0 sm:max-w-72"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
            />
          </div>
          <Table<(typeof items)[number]>
            {...TableCommonProps}
            className="guide-data-table"
            scroll={{ ...TableCommonProps.scroll, x: 360 }}
            rowKey="id"
            columns={[
              {
                title: "道具",
                render: (_, item) => (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <ItemLink
                      name={item.name}
                      id={item.id}
                    />
                    {!!item.variant && (
                      <Tag
                        className="m-0 whitespace-normal"
                        color="purple"
                      >
                        {item.variant}
                      </Tag>
                    )}
                  </div>
                ),
              },
              {
                title: "分类",
                dataIndex: "category",
                width: "19%",
                render: (name: string) =>
                  name ? (
                    <Tag
                      className="m-0 whitespace-normal"
                      color="blue"
                    >
                      {name}
                    </Tag>
                  ) : (
                    "—"
                  ),
              },
              {
                title: "收藏",
                dataIndex: "book",
                width: "25%",
                render: (name: string) =>
                  name ? (
                    <Tag
                      className="m-0 whitespace-normal"
                      color="purple"
                    >
                      {name}
                    </Tag>
                  ) : (
                    "—"
                  ),
              },
              {
                title: "物品搜索",
                width: 96,
                align: "center",
                render: (_, { searchable }) =>
                  searchable === undefined ? (
                    "—"
                  ) : (
                    <Tag
                      className="m-0"
                      color={searchable ? "green" : "default"}
                    >
                      {searchable ? "支持搜索" : "不支持搜索"}
                    </Tag>
                  ),
              },
            ]}
            dataSource={matches}
            pagination={{
              ...GuidePagination,
              current: page,
              onChange: setPage,
              showTotal: (total) => `共 ${total} 种`,
            }}
          />
        </div>
      </section>
      <RelatedGuides paths={["/item-search", "/recipe-list", "/shop-list", "/appraisals"]} />
    </>
  );
}

export default withPageTheme(ItemList);
