import { Input, Select, Table, type TableColumnsType, Tag } from "antd";
import { useState } from "react";

import { ItemLink } from "@/components/item/ItemLink";
import { GuideIntro, GuidePagination } from "@/components/site/GuideTable";
import { HumanRecordBooks, HumanRecordCategories, HumanRecords } from "@/data/human-record";
import { ItemDataById } from "@/data/item";
import { TableCommonProps } from "@/utils/consts";

import { withPageTheme } from "../layout";

const records = HumanRecords.map((entry) => ({ ...entry, name: ItemDataById[entry.item].name }));
const unlocks = [...new Set(records.map(({ unlock }) => unlock).filter(Boolean))];
const columns: TableColumnsType<(typeof records)[number]> = [
  {
    title: "编号",
    dataIndex: "recordId",
    width: 48,
    align: "right",
    className: "tabular-nums",
  },
  {
    title: "分类",
    dataIndex: "categoryName",
    width: 76,
    render: (name: string) => (
      <Tag
        color="purple"
        className="m-0 whitespace-normal"
      >
        {name}
      </Tag>
    ),
  },
  {
    title: "记录",
    width: "32%",
    render: (_, row) => (
      <div className="space-y-1">
        <ItemLink
          id={row.item}
          name={row.name}
        />
        {row.book !== 0 && <div className="text-xs text-gray-500">{row.bookName}</div>}
      </div>
    ),
  },
  {
    title: "摘要",
    render: (_, row) => (
      <div className="space-y-1">
        {row.unlock ? (
          <Tag
            color="purple"
            className="whitespace-normal"
          >
            {row.unlock}
          </Tag>
        ) : null}
        <div className="line-clamp-2 text-gray-600">{row.text}</div>
      </div>
    ),
  },
];

function HumanRecordsPage() {
  const [query, setQuery] = useState("");
  const [book, setBook] = useState<number>();
  const [category, setCategory] = useState<number>();
  const [unlock, setUnlock] = useState<string>();
  const keyword = query.trim().toLowerCase();
  const matches = records.filter(
    (record) =>
      (book === undefined || record.book === book) &&
      (category === undefined || record.category === category) &&
      (unlock === undefined || (unlock === "with" ? Boolean(record.unlock) : record.unlock === unlock)) &&
      [record.name, record.text, record.unlock].some((text) => text.toLowerCase().includes(keyword)),
  );

  return (
    <>
      <GuideIntro title="人类的记录">
        记录按收藏册与分类排列，同类记录沿用游戏内顺序。展开可阅读全文，部分记录会解锁装扮、发型或姿势。
      </GuideIntro>
      <section>
        <div className="mx-auto max-w-6xl">
          <div className="grid grid-cols-2 gap-2 rounded-xl border border-purple-100 bg-gray-50 p-3 sm:flex sm:flex-wrap">
            <Input
              aria-label="搜索记录名称、正文或解锁内容"
              placeholder="搜索记录名称、正文或解锁内容"
              className="col-span-2 w-full sm:max-w-80"
              allowClear
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <Select
              aria-label="收藏册"
              className="w-full sm:w-44"
              placeholder="全部收藏册"
              allowClear
              value={book}
              onChange={setBook}
              options={Object.entries(HumanRecordBooks).map(([value, label]) => ({ value: Number(value), label }))}
            />
            <Select
              aria-label="记录分类"
              className="w-full sm:w-36"
              placeholder="全部分类"
              allowClear
              value={category}
              onChange={setCategory}
              options={Object.entries(HumanRecordCategories).map(([value, label]) => ({ value: Number(value), label }))}
            />
            <Select
              aria-label="解锁条件"
              className="col-span-2 w-full sm:w-60"
              placeholder="全部解锁内容"
              allowClear
              showSearch
              optionFilterProp="label"
              value={unlock}
              onChange={setUnlock}
              options={[
                { value: "with", label: "有解锁内容" },
                { value: "", label: "未列出解锁内容" },
                ...unlocks.map((value) => ({ value, label: value })),
              ]}
            />
          </div>
          <Table<(typeof records)[number]>
            {...TableCommonProps}
            className="guide-data-table"
            sticky={false}
            scroll={{ x: 350 }}
            rowKey="item"
            columns={columns}
            dataSource={matches}
            pagination={GuidePagination}
            expandable={{
              columnWidth: 36,
              expandedRowRender: (record) => <div className="guide-record text-sm">{record.text}</div>,
            }}
          />
        </div>
      </section>
    </>
  );
}

export default withPageTheme(HumanRecordsPage);
