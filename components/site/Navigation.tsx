"use client";

import { RightOutlined } from "@ant-design/icons";
import cn from "classnames";
import { FC, useContext, useId, useState } from "react";

import { HOME_NAVIGATIONS, NAVIGATION_ITEMS } from "@/data/routes";
import { NavigationItem } from "@/types";
import { Icon, Link, PathnameContext } from "@/utils";

interface INavigationProps {
  onClick?: () => void;
}

export const Navigation: FC<INavigationProps> = ({ onClick }) => {
  const pathname = useContext(PathnameContext);

  const section = pathname.split("/")[1];
  const detailSections: Record<string, string> = {
    p: "pokemon-list",
    h: "habitat-list",
    hc: "habitat-list",
    i: "item-list",
    "item-search": "item-list",
    "best-moments": "photo-styles",
    buildings: "recipe-list",
  };
  const active = `/${detailSections[section] ?? section}`;
  const menuId = useId();
  const [menu, setMenu] = useState<{ active: string; groups: number[] }>();
  const defaultGroup =
    active === "/"
      ? 0
      : HOME_NAVIGATIONS[0].contents.findIndex((group) => group.contents.some((item) => active === item.path));
  const openGroups = menu?.active === active ? menu.groups : [defaultGroup];
  const renderItem = (item: NavigationItem) => (
    <Link
      key={item.path}
      href={item.path}
      onClick={onClick}
      className={cn("nav-item", active === item.path && "nav-item-active")}
    >
      <span className="nav-item-icon">
        <Icon name={item.icon} />
      </span>
      <span className="nav-item-label">{item.label}</span>
    </Link>
  );
  return (
    <div className="nav-content">
      {renderItem(NAVIGATION_ITEMS[0])}
      {HOME_NAVIGATIONS[0].contents.map((group, index) => {
        const open = openGroups.includes(index);
        const panelId = `${menuId}-${index}`;
        return (
          <div key={group.title}>
            <button
              type="button"
              className={cn(
                "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-4 py-2.5 text-left text-sm font-semibold text-slate-700 transition-colors hover:bg-purple-50 focus-visible:outline-2 focus-visible:outline-purple-500",
                open && "bg-purple-50 text-purple-900",
              )}
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() =>
                setMenu({ active, groups: open ? openGroups.filter((id) => id !== index) : [...openGroups, index] })
              }
            >
              {group.title}
              <RightOutlined
                aria-hidden="true"
                className={cn(
                  "text-xs text-purple-700 transition-transform motion-reduce:transition-none",
                  open && "rotate-90",
                )}
              />
            </button>
            <div
              id={panelId}
              hidden={!open}
              className="mt-1 space-y-1"
            >
              {group.contents.map(renderItem)}
            </div>
          </div>
        );
      })}
    </div>
  );
};
