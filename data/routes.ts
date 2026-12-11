import { NavigationItem } from "@/types";

type IHomepageNavigation = {
  title: string;
  contents: {
    title: string;
    contents: NavigationItem[];
  }[];
}[];

export const HOME_NAVIGATIONS: IHomepageNavigation = [
  {
    title: "站内导航",
    contents: [
      {
        title: "图鉴",
        contents: [
          { path: "/pokemon-list", label: "宝可梦一览", icon: "pokemon" },
          { path: "/habitat-list", label: "栖息地一览", icon: "habitat" },
          { path: "/item-list", label: "道具一览", icon: "collection" },
        ],
      },
      {
        title: "地点",
        contents: [
          { path: "/location-list", label: "城镇与云岛", icon: "town-1" },
          { path: "/dream-islands", label: "梦岛一览", icon: "梦岛" },
        ],
      },
      {
        title: "制作与交易",
        contents: [
          { path: "/recipe-list", label: "材料单一览", icon: "工匠" },
          { path: "/cooking", label: "料理一览", icon: "贪吃鬼" },
          { path: "/shop-list", label: "商店商品", icon: "交易" },
          { path: "/trades", label: "宝可梦交换", icon: "收藏家" },
        ],
      },
      {
        title: "宝可梦生活",
        contents: [
          { path: "/specialties", label: "特长一览", icon: "pokemon" },
          { path: "/preferences", label: "喜好一览", icon: "栽培" },
          { path: "/friendship-gifts", label: "友好度礼物", icon: "collection" },
        ],
      },
      {
        title: "任务与收集",
        contents: [
          { path: "/event-list", label: "活动一览", icon: "request" },
          { path: "/human-records", label: "人类的记录", icon: "tutorial" },
          { path: "/challenges", label: "挑战一览", icon: "request" },
          { path: "/wishes", label: "愿望一览", icon: "request" },
          { path: "/photo-styles", label: "拍照风格", icon: "photo" },
        ],
      },
    ],
  },
  {
    title: "站外导航",
    contents: [
      {
        title: "官方网站",
        contents: [
          {
            path: "https://www.pocoapokemon.jp/sc/",
            label: "简体中文",
            icon: "website-zh-hans",
            language: "zh-hans",
          },
          {
            path: "https://www.pocoapokemon.jp/tc/",
            label: "繁体中文",
            icon: "website-zh-hant",
            language: "zh-hant",
          },
          {
            path: "https://www.pocoapokemon.jp/ja/",
            label: "日文",
            icon: "website-ja",
            language: "ja",
          },
          {
            path: "https://pokopia.pokemon.com/en-us/",
            label: "英文",
            icon: "website-en",
            language: "en",
          },
        ],
      },
      {
        title: "实用网站",
        contents: [
          {
            path: "https://wiki.52poke.com/wiki/Pok%C3%A9mon_Pokopia",
            label: "神奇宝贝百科",
            icon: "52poke",
            language: "zh",
          },
          { path: "https://www.serebii.net/pokemonpokopia/", label: "Serebii.net", icon: "serebii", language: "en" },
          { path: "https://gamewith.jp/pocoapokemon/", label: "GameWith", icon: "gamewith", language: "ja" },
          {
            path: "https://game8.jp/pocoapokemon",
            label: "Game8",
            icon: "game8",
            language: "ja",
          },
        ],
      },
      {
        title: "联系作者",
        contents: [
          { path: "https://space.bilibili.com/16114399", label: "Bilibili", icon: "bilibili" },
          { path: "https://ifdian.net/a/Xzonn", label: "爱发电", icon: "afdian" },
          // { path: "https://github.com/Xzonn/PokemonLZADatabase", label: "GitHub", icon: "github" },
          { path: "https://sv.xzonn.top/wiki/%E9%A6%96%E9%A1%B5", label: "朱·紫数据库", icon: "sv-wiki" },
          { path: "https://za.xzonn.top/", label: "传说 Z-A 数据库", icon: "za-wiki" },
        ],
      },
    ],
  },
];

export const NAVIGATION_ITEMS: NavigationItem[] = [
  { path: "/", label: "首页", icon: "home" },
  ...HOME_NAVIGATIONS[0].contents.flatMap((group) => group.contents),
];
