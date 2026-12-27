import { Tag } from "antd";
import { FC } from "react";

import { Item } from "@/types";

import { ItemIcon } from "../../item/ItemIcon";

interface IProps {
  result: Item;
  onClick: () => void;
}

export const SearchItem: FC<IProps> = ({ result, onClick }) => (
  <a
    href={`/i/${result.id}`}
    onClick={onClick}
    className="search-item"
  >
    <ItemIcon
      item={result}
      size={40}
    />
    <div>
      <div className="search-item-name-line flex-wrap gap-1">
        <div className="search-item-name">{result.name}</div>
        {!!result.variant && <Tag color="purple">{result.variant}</Tag>}
      </div>
    </div>
  </a>
);
