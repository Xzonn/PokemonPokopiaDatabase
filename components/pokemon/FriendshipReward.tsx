import { Tag } from "antd";

import type { FriendshipGifts } from "@/data/friendship-gift";
import { ItemDataById } from "@/data/item";
import { PhotoIcon } from "@/utils";

import { ItemLink } from "../item/ItemLink";

export function FriendshipReward({ reward }: { reward: (typeof FriendshipGifts)[number]["rewards"][number] }) {
  if (reward.item !== undefined) {
    return (
      <ItemLink
        id={reward.item}
        name={ItemDataById[reward.item].name}
        count={reward.count}
      />
    );
  }
  if (!reward.pose) return <Tag color="purple">特殊对话：{reward.name}</Tag>;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <span className="inline-flex items-center gap-2">
        <PhotoIcon icon={reward.pose} />
        姿势：{reward.name}
      </span>
      <span className="inline-flex items-center gap-2">
        <PhotoIcon icon={reward.face} />
        <Tag
          color="purple"
          className="m-0"
        >
          面部表情
        </Tag>
      </span>
    </div>
  );
}
