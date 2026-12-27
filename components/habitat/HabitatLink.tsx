import { FC, Fragment } from "react";

import { HabitatDataById, ItemDataById } from "@/data";
import type { ShopStock } from "@/data/shop";
import { Link } from "@/utils";

import { HabitatIcon } from "./HabitatIcon";
import { ItemLink } from "../item/ItemLink";

export function ShopProduct({ entry }: { entry: (typeof ShopStock)[number] }) {
  return entry.habitat ? (
    <div className="flex flex-wrap items-center gap-2">
      <HabitatLink
        id={entry.habitat}
        showDetail={false}
      />
      <Link href={`/i/${entry.id}`}>提示道具</Link>
    </div>
  ) : (
    <ItemLink
      id={entry.id}
      name={entry.label ?? ItemDataById[entry.id].name}
      count={entry.count > 1 ? entry.count : undefined}
    />
  );
}

interface IProps {
  id: number;
  showDetail?: boolean;
}

export const HabitatLink: FC<IProps> = ({ id, showDetail = true }) => {
  const habitat = HabitatDataById[id];
  return (
    <>
      <span className="icon-wrapper-inline gap-1">
        <HabitatIcon
          habitat={habitat}
          size={24}
        />{" "}
        {habitat ? <Link href={`/h/${id.toString().padStart(3, "0")}`}>{habitat.name}</Link> : <span>不明</span>}
      </span>
      {habitat && showDetail ? (
        <>
          （包括：
          {habitat.detail.map((d, i) => (
            <Fragment key={i}>
              {d.alternative ? " 或 " : i === 0 ? null : "、"}
              <ItemLink
                name={d.name}
                count={d.count}
                id={d.itemId}
                categoryId={d.categoryId}
              />
            </Fragment>
          ))}
          ）
        </>
      ) : null}
    </>
  );
};
