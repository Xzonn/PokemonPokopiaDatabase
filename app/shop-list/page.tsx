import { Input, Select, Table } from "antd";
import { useEffect, useState } from "react";

import { ItemLink } from "@/components/item";
import { ItemDataById } from "@/data/item";
import { LocationData } from "@/data/location";
import { ShopStock, formatShopCondition } from "@/data/shop";
import { PaginationConfig, TableCommonProps } from "@/utils";

import { withPageTheme } from "../layout";

function ShopList() {
  const [shop, setShop] = useState("全部地点");
  const [query, setQuery] = useState("");
  useEffect(() => {
    setQuery(new URLSearchParams(window.location.search).get("item") ?? "");
  }, []);
  const keyword = query.trim();
  const stock = ShopStock.filter(
    (entry) =>
      (shop === "全部地点" || entry.shop === shop || (entry.shop === "普通区域商店" && shop !== "云岛商店")) &&
      (!keyword ||
        (/^\d+$/.test(keyword) ? entry.id === Number(keyword) : ItemDataById[entry.id].name.includes(keyword))),
  );
  return (
    <>
      <section>
        <h1>商店商品</h1>
      </section>
      <section>
        <div className="mb-4 flex flex-wrap gap-2">
          <Select
            aria-label="商店地点"
            className="min-w-44"
            value={shop}
            onChange={setShop}
            options={["全部地点", ...LocationData.map((location) => location.name), "云岛商店"].map((value) => ({
              value,
            }))}
          />
          <Input
            aria-label="搜索商品"
            allowClear
            className="max-w-60"
            placeholder="道具名称或编号"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <Table
          {...TableCommonProps}
          className="guide-data-table"
          scroll={{ ...TableCommonProps.scroll, x: "100%" }}
          rowKey={(entry) => [entry.id, entry.shop, entry.random, entry.condition, entry.count, entry.price].join("|")}
          dataSource={stock}
          columns={[
            {
              title: "商品",
              width: "24%",
              render: (_, entry) => (
                <ItemLink
                  id={entry.id}
                  name={ItemDataById[entry.id].name}
                  count={entry.count}
                />
              ),
            },
            { title: "生活币", dataIndex: "price", width: "12%" },
            {
              title: "销售方式",
              width: "18%",
              render: (_, entry) => (entry.random ? "每日随机商品" : "常驻商品"),
              filters: [
                { text: "常驻商品", value: 0 },
                { text: "每日随机商品", value: 1 },
              ],
              onFilter: (value, entry) => Number(entry.random) === value,
            },
            { title: "商店", dataIndex: "shop", width: "16%" },
            { title: "出现条件", dataIndex: "condition", render: formatShopCondition },
          ]}
          pagination={PaginationConfig}
        />
      </section>
    </>
  );
}

export default withPageTheme(ShopList);
