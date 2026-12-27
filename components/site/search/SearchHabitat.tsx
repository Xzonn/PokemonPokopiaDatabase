import { FC } from "react";

import { Habitat, HabitatCategory } from "@/types";

import { HabitatCategoryIcon } from "../../habitat/HabitatCategoryIcon";
import { HabitatIcon } from "../../habitat/HabitatIcon";

interface IProps {
  result: Habitat | HabitatCategory;
  onClick: () => void;
}

export const SearchHabitat: FC<IProps> = ({ result, onClick }) => (
  <a
    href={"index" in result ? `/h/${result.index.toString().padStart(3, "0")}` : `/hc/${result.id}`}
    onClick={onClick}
    className="search-item"
  >
    {"index" in result ? (
      <HabitatIcon
        habitat={result}
        size={40}
      />
    ) : (
      <HabitatCategoryIcon
        category={result}
        size={40}
      />
    )}
    <div>
      <div className="search-item-name-line">
        <div className="search-item-name">{result.name}</div>
      </div>
    </div>
  </a>
);
