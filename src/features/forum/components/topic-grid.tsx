import type { CSSProperties } from "react";

import { FORUM_TOPICS, type ForumTopic } from "@/features/forum/topics";
import { cn } from "@/lib/utils";

type TopicGridProps = {
  selected: ForumTopic | null;
  onSelect: (topic: ForumTopic | null) => void;
};

export function TopicGrid({ selected, onSelect }: TopicGridProps) {
  return (
    <div role="group" aria-label="Konuya göre süz" className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6 lg:gap-3.5">
      {FORUM_TOPICS.map(({ value, label, Icon }, i) => (
        <button
          key={value}
          type="button"
          data-topic={value}
          aria-pressed={selected === value}
          onClick={() => onSelect(selected === value ? null : value)}
          style={{ "--i": i } as CSSProperties}
          className={cn(
            "frm-in frm-topic flex min-h-26 flex-col justify-between rounded-[1.375rem] p-4 text-left lg:min-h-34",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            selected === value && "shadow-[inset_0_0_0_3px_var(--frm-d)]",
          )}
        >
          <Icon className="frm-topic-icon relative z-[1] size-7" strokeWidth={1.9} aria-hidden />
          <span className="relative z-[1] text-[15px] font-extrabold">{label}</span>
        </button>
      ))}
    </div>
  );
}
