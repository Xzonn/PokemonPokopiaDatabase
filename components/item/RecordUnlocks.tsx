import type { HumanRecords } from "@/data/human-record";
import { Link, PhotoIcon } from "@/utils";

export function RecordSources({ record }: { record: (typeof HumanRecords)[number] }) {
  return (
    <div className="space-y-1 text-sm">
      <div className="flex flex-wrap gap-x-3 gap-y-1">
        {record.locations.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
          >
            {label}
          </Link>
        ))}
      </div>
      <div className="text-gray-600">
        {record.frame ? <Link href="/challenges#rocket">{record.method}</Link> : record.method}
        {!!record.coordinates && <span className="tabular-nums">（{record.coordinates}）</span>}
      </div>
      {!!record.hint && <div>{record.hint}</div>}
    </div>
  );
}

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
          {record.frame ? <Link href={`/photo-styles#frame-${record.frame}`}>{name}</Link> : name}
        </span>
      ))}
    </div>
  );
}
