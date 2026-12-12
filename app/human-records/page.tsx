import { Input, Select, Table, type TableColumnsType, Tag } from "antd";
import { useState } from "react";

import { ItemLink } from "@/components/item/ItemLink";
import { GuideIntro, GuidePagination, RelatedGuides } from "@/components/site/GuideTable";
import { HumanRecordBooks, HumanRecordCategories, HumanRecordLocations, HumanRecords } from "@/data/human-record";
import { ItemDataById } from "@/data/item";
import { Link } from "@/utils";
import { TableCommonProps } from "@/utils/consts";

import { withPageTheme } from "../layout";

const records = HumanRecords.map((entry) => ({ ...entry, name: ItemDataById[entry.item].name }));
const unlocks = [...new Set(records.map(({ unlock }) => unlock).filter(Boolean))];
const availableLocations = new Set(records.flatMap(({ locations }) => locations.map(({ value }) => value)));
const locationOptions = [
  ...HumanRecordLocations.filter(({ random, value }) => !random && availableLocations.has(value)),
  { value: "dream", label: "全部梦岛" },
  ...HumanRecordLocations.filter(({ random, value }) => random && availableLocations.has(value)),
];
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
    width: 66,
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
    width: "29%",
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
    title: "位置",
    className: "w-[30%] sm:w-[24%]",
    render: (_, { locations, method }) => {
      if (!locations.length) return "—";
      const random = locations.some((location) => location.random);
      return (
        <div className="space-y-1">
          {locations.length > 1 && random ? (
            <Link href="/dream-islands">多个梦岛</Link>
          ) : (
            locations.map(({ href, label }) => (
              <div key={href}>
                <Link href={href}>{label}</Link>
              </div>
            ))
          )}
          <div className="text-xs text-gray-500">{method}</div>
        </div>
      );
    },
  },
  {
    title: "摘要",
    className: "hidden sm:table-cell",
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
  const [location, setLocation] = useState<string>();
  const keyword = query.trim().toLowerCase();
  const matches = records.filter(
    (record) =>
      (book === undefined || record.book === book) &&
      (category === undefined || record.category === category) &&
      (unlock === undefined || (unlock === "with" ? Boolean(record.unlock) : record.unlock === unlock)) &&
      (location === undefined ||
        record.locations.some(({ value, random }) => value === location || (location === "dream" && random))) &&
      [record.name, record.text, record.unlock].some((text) => text.toLowerCase().includes(keyword)),
  );

  return (
    <>
      <GuideIntro title="人类的记录">按地点查看记录的获取方式。展开记录可查看全文、解锁内容和候选梦岛。</GuideIntro>
      <section>
        <div className="mx-auto max-w-6xl">
          <div className="grid grid-cols-2 gap-2 rounded-xl border border-purple-100 bg-gray-50 p-3 sm:flex sm:flex-wrap">
            <Input
              aria-label="搜索记录名称、正文或解锁内容"
              placeholder="搜索记录名称、正文或解锁内容"
              className="col-span-2 w-full sm:max-w-72"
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
              className="w-full sm:w-52"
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
            <Select
              aria-label="地点"
              className="w-full sm:w-48"
              placeholder="全部地点"
              allowClear
              showSearch
              optionFilterProp="label"
              value={location}
              onChange={setLocation}
              options={locationOptions}
            />
          </div>
          <Table<(typeof records)[number]>
            {...TableCommonProps}
            className="guide-data-table"
            scroll={{ x: 350 }}
            rowKey="item"
            columns={columns}
            dataSource={matches}
            pagination={GuidePagination}
            expandable={{
              columnWidth: 36,
              expandedRowRender: (record) => (
                <div className="guide-record space-y-3 text-sm">
                  {record.locations.length > 1 && (
                    <div className="flex flex-wrap gap-x-3 gap-y-1">
                      <span>候选梦岛</span>
                      {record.locations.map(({ href, label }) => (
                        <Link
                          key={href}
                          href={href}
                        >
                          {label}
                        </Link>
                      ))}
                    </div>
                  )}
                  {record.unlock ? (
                    <Tag
                      color="purple"
                      className="whitespace-normal sm:hidden"
                    >
                      解锁内容：{record.unlock}
                    </Tag>
                  ) : null}
                  <div>{record.text}</div>
                </div>
              ),
            }}
          />
        </div>
      </section>
      <RelatedGuides paths={["/location-list", "/dream-islands", "/item-search", "/collectibles"]} />
    </>
  );
}

export default withPageTheme(HumanRecordsPage);
