import type { HumanRecords } from "@/data/human-record";
import { PhotoIcon } from "@/utils";

export function RecordUnlocks({ record }: { record: (typeof HumanRecords)[number] }) {
  return (
    <div className="flex flex-wrap items-center gap-2 border-t border-purple-100 pt-2">
      <strong>解锁内容</strong>
      {record.icons.map(({ icon, name }) => (
        <span
          key={icon}
          className="inline-flex items-center gap-1 rounded-lg bg-purple-50 px-2 py-1 text-sm"
        >
          <PhotoIcon icon={icon} />
          {name}
        </span>
      ))}
    </div>
  );
}
