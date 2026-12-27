"use client";

import { SearchOutlined } from "@ant-design/icons";
import { useClickAway, useDebounce, useEventListener } from "ahooks";
import { Input, type InputRef } from "antd";
import { FC, type Ref, useMemo, useRef, useState } from "react";

import { HabitatCategoryData, HabitatData, ItemData, NAVIGATION_ITEMS, PokemonData } from "@/data";
import { DreamIslands } from "@/data/dream-island";
import { PreferenceGroups } from "@/data/preference";
import { ESpecialities, NavigationItem, SearchResult } from "@/types";
import { getPokemonFullId } from "@/utils";

import { SearchHabitat } from "./SearchHabitat";
import { SearchItem } from "./SearchItem";
import { SearchNavigation } from "./SearchNavigation";
import { SearchPokemon } from "./SearchPokemon";

const islands = DreamIslands.filter(({ id }) => id).map(({ id, name }) => ({
  label: name,
  path: `/dream-islands/${id}`,
  icon: "梦岛",
  searchTerms: id === "9" ? ["奇趣梦岛"] : id === "8" ? ["海底梦岛"] : [],
}));
const specialties = ESpecialities.map((label) => ({ label, icon: label, path: `/specialties#${label}` }));
const preferences = PreferenceGroups.flatMap(({ values }) =>
  values.map((label) => ({ label, icon: "栽培", path: `/preferences/${encodeURIComponent(label)}` })),
);
const routes = [...NAVIGATION_ITEMS, { path: "/about", label: "关于网站", icon: "tutorial" }];

const searchAll = (keyword: string) => {
  if (!keyword) return [];
  const number = /^\d+$/.test(keyword) ? Number(keyword) : NaN;
  const matches = (text: string) => text.toLowerCase().includes(keyword);
  const matchesName = (entry: { name: string; japanese: string; english: string }) =>
    matches(entry.name) || matches(entry.japanese) || matches(entry.english);

  const links = (entries: NavigationItem[], limit: number): SearchResult[] =>
    entries
      .filter(({ label, searchTerms }) => matches(label) || searchTerms?.some(matches))
      .sort((a, b) => Number(b.label.toLowerCase() === keyword) - Number(a.label.toLowerCase() === keyword))
      .slice(0, limit)
      .map((data) => ({ type: "navigation", data }));
  const pokemon = PokemonData.filter(
    (entry) =>
      matchesName(entry) || matches(entry.formName) || entry.index % 10000 === number || entry.index === number,
  );
  const habitats = HabitatData.filter(
    (entry) => matchesName(entry) || entry.index % 10000 === number || entry.index === number,
  );
  const categories = HabitatCategoryData.filter((entry) => matchesName(entry) || entry.id === keyword);
  const items = ItemData.filter((item) => matchesName(item) || item.id === number || String(item.id).includes(keyword));
  if (Number.isFinite(number)) {
    items.sort((left, right) => Number(right.id === number) - Number(left.id === number));
  } else {
    items.sort((left, right) => Number(right.name === keyword) - Number(left.name === keyword));
  }
  const groups: { label: string; results: SearchResult[] }[] = [
    { label: "梦岛", results: links(islands, islands.length) },
    { label: "站内导航", results: links(routes, 4) },
    { label: "特长", results: links(specialties, 4) },
    { label: "喜好", results: links(preferences, 4) },
    { label: "宝可梦", results: pokemon.slice(0, 6).map((data) => ({ type: "pokemon", data })) },
    { label: "栖息地", results: habitats.slice(0, 4).map((data) => ({ type: "habitat", data })) },
    { label: "栖息地分类", results: categories.slice(0, 4).map((data) => ({ type: "habitat", data })) },
    { label: "道具", results: items.slice(0, 8).map((data) => ({ type: "item", data })) },
  ];
  return groups.filter((group) => group.results.length);
};

const renderSearchResult = (result: SearchResult, onClick: () => void) => {
  const { type, data } = result;

  switch (type) {
    case "navigation":
      return (
        <SearchNavigation
          key={data.path}
          result={data}
          onClick={onClick}
        />
      );
    case "pokemon":
      return (
        <SearchPokemon
          key={`p-${getPokemonFullId(data)}`}
          result={data}
          onClick={onClick}
        />
      );
    case "habitat":
      return (
        <SearchHabitat
          key={`h-${data.id}`}
          result={data}
          onClick={onClick}
        />
      );
    case "item":
      return (
        <SearchItem
          key={`i-${data.id}`}
          result={data}
          onClick={onClick}
        />
      );
    default:
      return null;
  }
};

interface IProps {
  onClick?: () => void;
  inputRef?: Ref<InputRef>;
}

export const SearchBar: FC<IProps> = ({ onClick, inputRef }) => {
  const container = useRef<HTMLDivElement>(null);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [open, setOpen] = useState(false);
  const keyword = searchKeyword.trim().toLowerCase();
  const debounced = useDebounce(keyword, { wait: 200 });
  const groups = useMemo(() => searchAll(debounced), [debounced]);
  const showSearchResults = open && keyword.length > 0 && debounced === keyword;
  useClickAway(() => setOpen(false), container, "pointerdown");
  useEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape" && !event.isComposing) {
        event.stopPropagation();
        setOpen(false);
      }
    },
    { capture: true, enable: open && keyword.length > 0 },
  );

  const selectResult = () => {
    setSearchKeyword("");
    setOpen(false);
    onClick?.();
  };

  return (
    <div
      className="relative"
      ref={container}
    >
      <Input
        ref={inputRef}
        aria-label="站内搜索"
        placeholder="搜索"
        value={searchKeyword}
        allowClear
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onChange={(event) => {
          setSearchKeyword(event.target.value);
          setOpen(true);
        }}
        prefix={<SearchOutlined className="text-gray-400" />}
        className="search-input"
      />
      {showSearchResults ? (
        <div
          className="search-results"
          key={debounced}
        >
          {groups.length ? (
            groups.map(({ label, results }) => (
              <div
                key={label}
                role="group"
                aria-label={label}
              >
                <div className="border-y border-purple-100 bg-purple-50 px-3 py-1.5 text-xs font-semibold text-purple-800">
                  {label}
                </div>
                {results.map((result) => renderSearchResult(result, selectResult))}
              </div>
            ))
          ) : (
            <div className="px-4 py-3 text-gray-500">没有找到相关结果</div>
          )}
        </div>
      ) : null}
    </div>
  );
};
