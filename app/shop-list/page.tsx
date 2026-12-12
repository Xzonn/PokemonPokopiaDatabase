import { Input, Select, Table, Tag } from "antd";
import { useEffect, useState } from "react";

import { ItemLink } from "@/components/item";
import { GuideIntro, GuidePagination, RelatedGuides } from "@/components/site/GuideTable";
import { ItemDataById } from "@/data/item";
import { LocationData } from "@/data/location";
import { ShopStock, formatShopCondition } from "@/data/shop";
import { TableCommonProps } from "@/utils";

import { withPageTheme } from "../layout";

function ShopList() {
  const [shop, setShop] = useState("全部地点");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  useEffect(() => {
    setQuery(new URLSearchParams(window.location.search).get("item") ?? "");
  }, []);
  const keyword = query.trim().toLowerCase();
  const stock = ShopStock.filter(
    (entry) =>
      (shop === "全部地点" || entry.shop === shop || (entry.shop === "普通区域商店" && shop !== "云岛商店")) &&
      (!keyword ||
        (/^\d+$/.test(keyword)
          ? entry.id === Number(keyword)
          : ItemDataById[entry.id].name.toLowerCase().includes(keyword))),
  );
  return (
    <>
      <GuideIntro title="商店商品">
        按地点、道具名称或编号查询普通区域商店、各城镇专属商店和云岛商店的商品价格、销售方式与出现条件。
      </GuideIntro>
      <section>
        <div className="mx-auto max-w-6xl">
          <div className="mb-4 flex flex-wrap gap-2 rounded-xl border border-purple-100 bg-gray-50 p-3">
            <Select
              aria-label="商店地点"
              className="w-full sm:w-52"
              value={shop}
              onChange={(value) => {
                setShop(value);
                setPage(1);
              }}
              options={["全部地点", "普通区域商店", ...LocationData.map((location) => location.name), "云岛商店"].map(
                (value) => ({
                  value,
                }),
              )}
            />
            <Input
              aria-label="搜索商品"
              allowClear
              className="w-full sm:max-w-72"
              placeholder="道具名称或编号"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
            />
          </div>
          <Table<(typeof ShopStock)[number]>
            {...TableCommonProps}
            className="guide-data-table"
            scroll={{ ...TableCommonProps.scroll, x: 740 }}
            rowKey={(entry) =>
              [entry.id, entry.shop, entry.random, entry.condition, entry.count, entry.price].join("|")
            }
            dataSource={stock}
            columns={[
              {
                title: "商品",
                width: "24%",
                render: (_, entry) => (
                  <ItemLink
                    id={entry.id}
                    name={ItemDataById[entry.id].name}
                    count={entry.count > 1 ? entry.count : undefined}
                  />
                ),
              },
              {
                title: "生活币",
                dataIndex: "price",
                width: 104,
                align: "right",
                className: "tabular-nums",
                sorter: (left, right) => left.price - right.price,
              },
              {
                title: "销售方式",
                width: 126,
                render: (_, entry) => (
                  <Tag color={entry.random ? "gold" : "green"}>{entry.random ? "每日随机商品" : "常驻商品"}</Tag>
                ),
                filters: [
                  { text: "常驻商品", value: 0 },
                  { text: "每日随机商品", value: 1 },
                ],
                onFilter: (value, entry) => Number(entry.random) === value,
              },
              { title: "商店", dataIndex: "shop", width: "16%" },
              { title: "出现条件", dataIndex: "condition", render: formatShopCondition },
            ]}
            pagination={{ ...GuidePagination, current: page, onChange: setPage }}
          />
        </div>
      </section>
      <RelatedGuides paths={["/item-list", "/ranks", "/trades", "/recipe-list"]} />
    </>
  );
}

export default withPageTheme(ShopList);
