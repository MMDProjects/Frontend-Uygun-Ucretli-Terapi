import { cn } from "@/lib/utils";

type TopicFaceProps = { smiling?: boolean; className?: string };

// Rengini en yakın [data-topic] öğesinden alan konuşma balonu.
// Danışan sorularında yüz nötrdür; gülen yüz yalnızca davet kartında kullanılır.
export function TopicFace({ smiling = false, className }: TopicFaceProps) {
  return (
    <svg viewBox="0 0 60 60" aria-hidden className={cn("size-14 shrink-0", className)}>
      <path
        fill="var(--frm-s)"
        d="M30 4c15 0 26 10 26 24S45 52 30 52c-4 0-8-.7-11-2L7 56l3-12C6 40 4 34 4 28 4 14 15 4 30 4z"
      />
      <g className="frm-eyes" fill="var(--frm-d)">
        <circle cx="22" cy="26" r="3" />
        <circle cx="38" cy="26" r="3" />
      </g>
      <path
        d={smiling ? "M22 37q8 7 16 0" : "M24 38h12"}
        fill="none"
        stroke="var(--frm-d)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
