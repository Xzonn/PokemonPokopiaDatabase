import { Descriptions, Input, Select, Table, type TableColumnsType, Tag } from "antd";
import { useState } from "react";

import { ItemLink } from "@/components/item/ItemLink";
import { GuideIntro, GuidePagination, RelatedGuides, useAnchoredPagination } from "@/components/site/GuideTable";
import { ItemDataById } from "@/data/item";
import { ItemCollectionBooks, ItemSearchBlocks } from "@/data/item-collection";
import { Link } from "@/utils/components/Link";
import { DescriptionsCommonProps2, TableCommonProps } from "@/utils/consts";

import { withPageTheme } from "../layout";

const entries = ItemCollectionBooks.flatMap(({ name: book, ids }) =>
  ids.map((id) => ({ ...ItemDataById[id], book, block: ItemSearchBlocks.has(id) })),
);

const columns: TableColumnsType<(typeof entries)[number]> = [
  {
    title: "道具",
    render: (_, { id, name }) => (
      <ItemLink
        id={id}
        name={name}
      />
    ),
  },
  {
    title: "收藏与分类",
    className: "w-[34%]",
    render: (_, { book, category }) => (
      <>
        <div>{book}</div>
        <div className="text-xs text-gray-500">{category}</div>
      </>
    ),
  },
  {
    title: "物品搜索",
    width: 96,
    render: (_, { block }) => (
      <Tag
        className="m-0 whitespace-normal"
        color={block ? "default" : "purple"}
      >
        {block ? "方块不支持" : "登记后可选"}
      </Tag>
    ),
  },
];

function ItemSearch() {
  const [query, setQuery] = useState("");
  const [book, setBook] = useState<string>();
  const [status, setStatus] = useState<string>();
  const { pagination, resetPage } = useAnchoredPagination(
    (id) => entries.findIndex((entry) => id === `search-item-${entry.id}`),
    () => {
      setBook(undefined);
      setStatus(undefined);
      setQuery("");
    },
  );
  const keyword = query.trim().toLowerCase();
  const matches = entries.filter(
    (item) =>
      (!book || item.book === book) &&
      (!status || item.block === (status === "block")) &&
      [item.name, item.english, item.japanese, String(item.id)].some((value) => value.toLowerCase().includes(keyword)),
  );
  return (
    <>
      <GuideIntro title="物品搜索">
        购买物品搜索补丁后，可通过图鉴寻找已登记并存在于当前地图的物品。它会指引现有物品的方向，方块无法搜索。
      </GuideIntro>
      <section>
        <h2 id="使用方法">使用方法</h2>
        <Descriptions
          {...DescriptionsCommonProps2}
          className="description-2 mx-auto max-w-5xl"
          items={[
            {
              key: "unlock",
              label: "解锁",
              children: (
                <>
                  更新到 3.0.0 后，把<Link href="/location-list#干巴巴荒野的城镇">干巴巴荒野的城镇</Link>的环境等级升至
                  3 级，在宝可梦中心电脑的商店花 300 生活币购买
                  <ItemLink
                    id={3969}
                    name="物品搜索补丁"
                  />
                  。
                </>
              ),
            },
            {
              key: "choose",
              label: "开始搜索",
              children: "打开图鉴的“收藏 → 物品”，选中已登记的物品并按 ＋ 键，再按 A 键查看方向。",
            },
            {
              key: "scope",
              label: "搜索范围",
              children: "查看当前地图中已摆放或放入储物容器的物品。进入需要切换地图的室内时，搜索范围改为该室内。",
            },
            {
              key: "missing",
              label: "未找到",
              children: "没有匹配物品时，图鉴会提示当前地图内找不到。换到另一地图后可再次搜索。",
            },
          ]}
        />
      </section>
      <section>
        <h2 id="收藏物品">收藏物品</h2>
        <div className="mx-auto max-w-5xl">
          <div className="grid grid-cols-2 gap-2 rounded-xl border border-purple-100 bg-gray-50 p-3 sm:flex sm:flex-wrap">
            <Input
              aria-label="搜索收藏物品"
              className="col-span-2 w-full sm:max-w-72"
              placeholder="物品名称或编号"
              value={query}
              allowClear
              onChange={(event) => {
                setQuery(event.target.value);
                resetPage();
              }}
            />
            <Select
              aria-label="收藏册"
              className="w-full sm:w-44"
              placeholder="全部收藏册"
              value={book}
              allowClear
              options={ItemCollectionBooks.map(({ name }) => ({ value: name }))}
              onChange={(value) => {
                setBook(value);
                resetPage();
              }}
            />
            <Select
              aria-label="物品搜索状态"
              className="w-full sm:w-40"
              placeholder="全部搜索状态"
              value={status}
              allowClear
              options={[
                { value: "available", label: "登记后可选" },
                { value: "block", label: "方块不支持" },
              ]}
              onChange={(value) => {
                setStatus(value);
                resetPage();
              }}
            />
          </div>
          <Table
            {...TableCommonProps}
            className="guide-data-table"
            scroll={{ x: 340 }}
            rowKey="id"
            onRow={({ id }) => ({ id: `search-item-${id}`, className: "scroll-mt-24" })}
            columns={columns}
            dataSource={matches}
            pagination={pagination || GuidePagination}
          />
        </div>
      </section>
      <RelatedGuides paths={["/item-list", "/collectibles", "/human-records", "/recipe-list"]} />
    </>
  );
}

export default withPageTheme(ItemSearch);
