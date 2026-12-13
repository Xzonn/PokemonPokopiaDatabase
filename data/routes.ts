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
        title: "图鉴与探索",
        contents: [
          { path: "/pokemon-list", label: "宝可梦一览", icon: "pokemon" },
          { path: "/habitat-list", label: "栖息地一览", icon: "habitat" },
          { path: "/location-list", label: "城镇与云岛", icon: "town-1" },
          {
            path: "/dream-islands",
            label: "梦岛一览",
            icon: "梦岛",
            searchTerms: ["海底梦岛", "奇趣梦岛", "奇妙梦岛"],
          },
          { path: "/specialties", label: "特长一览", icon: "option" },
          {
            path: "/ditto-moves",
            label: "百变怪招式",
            icon: "变身",
            searchTerms: ["招式一览", "招式强化", "潜水", "电磁飘浮"],
          },
          { path: "/preferences", label: "喜好一览", icon: "栽培" },
          {
            path: "/activities",
            label: "常驻玩法奖励",
            icon: "带动气氛",
            searchTerms: ["跳大绳", "大跳绳", "捉迷藏", "集章", "印章卡", "苔卡比兽供奉"],
          },
        ],
      },
      {
        title: "道具与制作",
        contents: [
          { path: "/item-list", label: "道具一览", icon: "collection" },
          { path: "/recipe-list", label: "材料单一览", icon: "工匠" },
          { path: "/cooking", label: "料理一览", icon: "贪吃鬼" },
          { path: "/shop-list", label: "商店商品", icon: "交易" },
          { path: "/trades", label: "宝可梦交换", icon: "收藏家" },
          { path: "/appraisals", label: "遗失物鉴定", icon: "鉴定", searchTerms: ["遗失物鉴定与化石"] },
          {
            path: "/water-rewards",
            label: "水域奖励",
            icon: "滋润",
            searchTerms: ["水面闪光", "海中漩涡", "水面闪光与海中漩涡", "随机收藏物品"],
          },
          {
            path: "/collectibles",
            label: "CD 与玩偶",
            icon: "DJ",
            searchTerms: ["唱片", "音乐CD", "CD 乐曲", "梦岛玩偶", "玩偶一览"],
          },
        ],
      },
      {
        title: "任务与记录",
        contents: [
          {
            path: "/ranks",
            label: "等级解锁",
            icon: "town-6",
            searchTerms: ["环境等级", "训练家等级", "训练家级别", "环境分数", "图鉴奖励", "图鉴完成", "里程碑"],
          },
          { path: "/event-list", label: "活动一览", icon: "request" },
          { path: "/human-records", label: "人类的记录", icon: "tutorial" },
          { path: "/challenges", label: "挑战一览", icon: "找东西" },
          { path: "/wishes", label: "愿望一览", icon: "发光" },
          { path: "/friendship-gifts", label: "友好度礼物", icon: "收纳" },
          { path: "/photo-styles", label: "拍照风格", icon: "photo" },
          { path: "/trends", label: "潮流与靓照", icon: "潮流", searchTerms: ["乐陶陶", "潮流系统", "拍照得分"] },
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
  { path: "/item-search", label: "物品搜索", icon: "稀有物", searchTerms: ["道具搜索", "物品搜索补丁"] },
  { path: "/best-moments", label: "最佳瞬间", icon: "彩绘", searchTerms: ["相框", "拍照条件"] },
  { path: "/buildings", label: "建筑与建筑套组", icon: "建造", searchTerms: ["建造", "建筑一览", "住宅", "入住"] },
];
