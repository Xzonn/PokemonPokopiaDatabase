import { Input, Select, Table } from "antd";
import { useState } from "react";

import { ItemLink } from "@/components/item";
import { ItemData, ItemDataById } from "@/data/item";
import raw from "@/data/item-collection.txt?raw";
import { PaginationConfig, TableCommonProps, parseTSV } from "@/utils";

import { withPageTheme } from "../layout";

const bookNames = ["收藏", "收藏（活动）", "收藏（冒泡泡）", "收藏（乐陶陶）"];
const books = parseTSV(raw, (row) => ({
  name: bookNames[Number(row["收藏编号"])],
  ids: row["道具编号"].split("|").map(Number),
}));
const collection = books.flatMap(({ name, ids }) => ids.map((id) => ({ ...ItemDataById[id], book: name })));
const collected = new Set(collection.map((item) => item.id));
const items = [
  ...collection,
  ...ItemData.filter((item) => !collected.has(item.id)).map((item) => ({ ...item, book: "" })),
];

function ItemList() {
  const [book, setBook] = useState("全部收藏");
  const [category, setCategory] = useState<string>();
  const [query, setQuery] = useState("");
  const entries =
    book === "全部道具" ? items : book === "全部收藏" ? collection : collection.filter((item) => item.book === book);
  const categories = [...new Set(entries.map((item) => item.category).filter(Boolean))];
  const keyword = query.trim().toLowerCase();
  const matches = entries.filter(
    (item) =>
      (!category || category === item.category) &&
      (!keyword ||
        [item.name, item.japanese, item.english, String(item.id)].some((name) => name.toLowerCase().includes(keyword))),
  );

  return (
    <>
      <section>
        <h1>道具一览</h1>
      </section>
      <section>
        <div className="mb-4 flex flex-wrap gap-2">
          <Select
            aria-label="收藏"
            className="min-w-36"
            value={book}
            options={["全部收藏", ...books.map(({ name }) => name), "全部道具"].map((value) => ({ value }))}
            onChange={(value) => {
              setBook(value);
              setCategory(undefined);
            }}
          />
          <Select
            aria-label="分类"
            className="min-w-32"
            placeholder="全部分类"
            allowClear
            value={category}
            onChange={setCategory}
            options={categories.map((value) => ({ value }))}
          />
          <Input
            aria-label="搜索道具"
            placeholder="名称或编号"
            allowClear
            className="max-w-60"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <Table
          {...TableCommonProps}
          rowKey="id"
          columns={[
            {
              title: "道具",
              render: (_, item) => (
                <ItemLink
                  name={item.name}
                  id={item.id}
                />
              ),
            },
            { title: "分类", dataIndex: "category" },
            { title: "收藏", dataIndex: "book" },
          ]}
          dataSource={matches}
          pagination={{ ...PaginationConfig, showTotal: (total) => `共 ${total} 种` }}
        />
      </section>
    </>
  );
}

export default withPageTheme(ItemList);
