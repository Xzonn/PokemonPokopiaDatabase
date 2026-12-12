"use client";

import { MenuOutlined, SearchOutlined } from "@ant-design/icons";
import { Drawer, type InputRef, Tabs, TabsProps } from "antd";
import { FC, useContext, useMemo, useRef, useState } from "react";

import { Link } from "@/utils";

import { Navigation } from "./Navigation";
import { TableOfContents } from "./TableOfContents";
import { TocContext } from "./TocObserver";
import { SearchBar } from "./search";

export const Header: FC = () => {
  const [drawer, setDrawer] = useState<"menu" | "search">();
  const searchInput = useRef<InputRef>(null);
  const { tocItems = [] } = useContext(TocContext) || {};

  const items: TabsProps["items"] = useMemo(
    () => [
      {
        key: "nav-site",
        label: "站内导航",
        children: <Navigation onClick={() => setDrawer(undefined)} />,
      },
      ...(tocItems.length > 0
        ? [
            {
              key: "nav-toc",
              label: "目录",
              children: <TableOfContents onClick={() => setDrawer(undefined)} />,
            },
          ]
        : []),
    ],
    [tocItems.length],
  );

  return (
    <>
      <header>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center">
              <Link
                href="/"
                className="text-primary flex items-center text-2xl font-bold"
              >
                <span className="logo" />
                Pokopia 数据库
              </Link>
            </div>

            <div className="mx-8 hidden max-w-lg flex-1 md:block">
              <SearchBar />
            </div>

            <div className="flex shrink-0 items-center gap-1 md:hidden">
              <button
                type="button"
                className="p-2 transition-colors hover:bg-gray-50"
                aria-label="打开搜索"
                onClick={() => setDrawer("search")}
              >
                <SearchOutlined className="text-xl" />
              </button>
              <button
                type="button"
                className="p-2 transition-colors hover:bg-gray-50"
                aria-label="切换菜单"
                onClick={() => setDrawer("menu")}
              >
                <MenuOutlined className="text-xl" />
              </button>
            </div>
          </div>
        </div>
      </header>
      <div className="header-fake">
        <div />
      </div>
      <Drawer
        destroyOnHidden={true}
        open={drawer !== undefined}
        onClose={() => setDrawer(undefined)}
        afterOpenChange={(open) => {
          if (open && drawer === "search") searchInput.current?.focus();
        }}
        zIndex={1200}
        placement="top"
        classNames={{
          body: "flex flex-col gap-4",
        }}
        styles={{
          wrapper: { height: "100%" },
        }}
      >
        <SearchBar
          inputRef={searchInput}
          onClick={() => setDrawer(undefined)}
        />
        <Tabs items={items} />
      </Drawer>
    </>
  );
};
