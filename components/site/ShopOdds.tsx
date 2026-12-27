import { Collapse, Descriptions, Select } from "antd";
import { useEffect, useState } from "react";

import type { ShopStock } from "@/data/shop";
import { days, rates, start } from "@/data/shop-odds.json";
import { DescriptionsCommonProps2 } from "@/utils";

import { percent } from "./GuideTable";

export const areas = ["普通区域商店", "云岛商店"] as const;
export type Area = (typeof areas)[number];

export function useShopDay() {
  const [day, setDay] = useState(0);
  useEffect(() => {
    const now = new Date();
    const weekday = (now.getDay() + (now.getHours() < 5 ? 6 : 0)) % 7;
    if (weekday === 2) {
      const date = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
      const elapsed = (date - Date.parse(start)) / 86400000;
      const weeks = Math.max(0, 1 + Math.floor((elapsed - ((now.getDay() + 5) % 7)) / 7));
      setDay(1 + (weeks % 3));
    } else if (weekday === 6) setDay(4);
  }, []);
  return [day, setDay] as const;
}

export function ShopDaySelect({ day, onChange }: { day: number; onChange: (day: number) => void }) {
  return (
    <Select
      aria-label="商店轮换"
      className="w-full sm:w-60"
      value={day}
      onChange={onChange}
      options={days.map((name, value) => ({
        value,
        label: value === 0 ? name : `${value === 4 ? "周六" : "周二"} · ${name}`,
      }))}
    />
  );
}

type Stock = Omit<(typeof ShopStock)[number], "id">;

export function useShopOdds() {
  const [day, setDay] = useShopDay();
  const [slots, setSlots] = useState(5);
  const chance = {
    title: "当日出现",
    width: 110,
    align: "right" as const,
    className: "tabular-nums",
    render: (_: unknown, entry: Stock) => {
      if (!entry.random) return "—";
      const items: Record<number, number[][]> = rates[entry.shop as Area].items;
      return (
        <>
          {percent(items[entry.pool][slots - 3][day])}
          {!!entry.base && <div className="text-xs text-gray-500">折扣基价 {entry.base}</div>}
        </>
      );
    },
  };
  const limit = {
    title: "限购",
    width: 72,
    align: "right" as const,
    className: "tabular-nums",
    render: (_: unknown, row: Stock) => (row.limit ? `${row.limit} 次` : "不限"),
  };
  const controls = (
    <div className="mb-3 flex flex-wrap items-center gap-2">
      <ShopDaySelect
        day={day}
        onChange={setDay}
      />
      <Select
        aria-label="已开放货位"
        value={slots}
        onChange={setSlots}
        options={[3, 4, 5].map((value) => ({ value, label: `开放 ${value} 个货位` }))}
      />
      <span className="text-sm text-gray-600">按全部商品可选计算同一道具当天至少出现一次的概率。</span>
    </div>
  );
  return { chance, limit, controls };
}

export function ShopRules() {
  return (
    <Collapse
      size="small"
      className="mb-3"
      items={[
        {
          key: "shop",
          label: "每日货位、轮换与折扣规则",
          children: (
            <Descriptions
              {...DescriptionsCommonProps2}
              className="tabular-nums"
              items={[
                {
                  label: "普通区域",
                  children: "初始 3 格。开放干巴巴荒野后，已开放区域环境等级之和达到 10、20 时分别开放第 4、5 格。",
                },
                { label: "云岛", children: "初始 3 格。环境等级达到 3、7 时分别开放第 4、5 格。" },
                {
                  label: "每周轮换",
                  children:
                    "每天 05:00 切换。周二依次轮换材料单及套组、建设套组、种子。周六首格优先宝可金属或稀有宝可金属。",
                },
                {
                  label: "选货",
                  children:
                    "已学会的材料单退出抽取，套组中有未学会的配方即可参加。随机排列后依次填入首个符合分类的空位，余位先按默认分类、再按普通商品补充。",
                },
                { label: "折扣名额", children: "每天随机选 0 或 1 件打折，特殊日优先当日分类。折扣不影响入选概率。" },
                {
                  label: "折后价格",
                  children:
                    "基价通常为售价。乘以 50%～90% 的随机系数后向下取整。降幅不足 10 时减收 5 生活币，否则把折后价向上取整到 10 的倍数。",
                },
              ]}
            />
          ),
        },
      ]}
    />
  );
}
