import { Input, Select, Table, Tag } from "antd";
import { useEffect, useState } from "react";

import { ShopProduct } from "@/components/habitat/HabitatLink";
import { GuideIntro, GuidePagination, RelatedGuides } from "@/components/site/GuideTable";
import { ShopRules, useShopOdds } from "@/components/site/ShopOdds";
import { ItemDataById } from "@/data/item";
import { LocationData } from "@/data/location";
import { ShopStock } from "@/data/shop";
import { TableCommonProps } from "@/utils";

import { withPageTheme } from "../layout";

const entries = ShopStock.map((entry, key) => ({ ...entry, key }));

function ShopList() {
  const [shop, setShop] = useState("全部地点");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const odds = useShopOdds();
  useEffect(() => {
    setQuery(new URLSearchParams(window.location.search).get("item") ?? "");
  }, []);
  const keyword = query.trim().toLowerCase();
  const stock = entries.filter(
    (entry) =>
      (shop === "全部地点" || entry.shop === shop || (entry.shop === "普通区域商店" && shop !== "云岛商店")) &&
      (!keyword ||
        (/^\d+$/.test(keyword)
          ? entry.id === Number(keyword) || entry.book === Number(keyword)
          : (entry.label ?? ItemDataById[entry.id].name).toLowerCase().includes(keyword) ||
            (entry.habitat && ItemDataById[entry.id].variant.includes(keyword)))),
  );
  return (
    <>
      <GuideIntro title="商店商品">
        按地点、道具名称或编号查询普通区域商店、各城镇专属商店和云岛商店的商品价格、销售方式与出现条件。
      </GuideIntro>
      <section>
        <div className="mx-auto max-w-6xl">
          <ShopRules />
          {odds.controls}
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
          <Table<(typeof entries)[number]>
            {...TableCommonProps}
            className="guide-data-table"
            scroll={{ ...TableCommonProps.scroll, x: 960 }}
            rowKey="key"
            dataSource={stock}
            columns={[
              {
                title: "商品（每次购买）",
                width: "20%",
                render: (_, entry) => <ShopProduct entry={entry} />,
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
              { title: "商店", dataIndex: "shop", width: "14%" },
              odds.limit,
              odds.chance,
              { title: "出现条件", dataIndex: "condition" },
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
