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
      <div className="search-item-name-line">
        <div className="search-item-name">{result.name}</div>
      </div>
    </div>
  </a>
);
