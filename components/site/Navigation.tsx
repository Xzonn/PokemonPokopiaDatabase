"use client";

import cn from "classnames";
import { FC, useContext } from "react";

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
  };
  const active = `/${detailSections[section] ?? section}`;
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
      {HOME_NAVIGATIONS[0].contents.map((group, index) => (
        <details
          key={group.title}
          open={group.contents.some((item) => active === item.path) || (active === "/" && index === 0)}
        >
          <summary className="cursor-pointer px-3 py-2 font-semibold">{group.title}</summary>
          {group.contents.map(renderItem)}
        </details>
      ))}
    </div>
  );
};
