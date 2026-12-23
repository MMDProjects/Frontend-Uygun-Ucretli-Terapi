import type { CSSProperties } from "react";

import type { ForumTopic } from "@/features/forum/topics";

const order = (i: number) => ({ "--i": i }) as CSSProperties;

const VINES = [
  "M240 430C240 350 130 350 128 262S250 180 246 100",
  "M200 361C290 345 372 330 376 262",
  "M206 166C270 205 372 180 388 122",
  "M252 351C254 330 246 315 244 290",
  "M140 312C90 320 62 300 60 268",
];

const LEAVES = [
  { x: 172, y: 334, r: -60, i: 1, fill: "#4d978b" },
  { x: 296, y: 336, r: 20, i: 2, fill: "#99c3bd" },
  { x: 129, y: 250, r: 55, i: 2, fill: "#99c3bd" },
  { x: 222, y: 196, r: -35, i: 3, fill: "#4d978b" },
  { x: 322, y: 177, r: 165, i: 3, fill: "#4d978b" },
  { x: 238, y: 390, r: 70, i: 0, fill: "#99c3bd" },
];

const MOUTHS = { smile: "M-13-42q13 12 26 0", flat: "M-9-39h18", worried: "M-12-37q12-9 24 0" };

const BUBBLES: {
  x: number;
  y: number;
  scale: number;
  topic: ForumTopic;
  mouth: keyof typeof MOUTHS;
  i: number;
}[] = [
  { x: 246, y: 104, scale: 1.05, topic: "COCUK", mouth: "smile", i: 4 },
  { x: 392, y: 124, scale: 0.86, topic: "ILISKI", mouth: "smile", i: 5 },
  { x: 376, y: 264, scale: 0.92, topic: "KAYGI", mouth: "worried", i: 3 },
  { x: 128, y: 214, scale: 0.98, topic: "AILE", mouth: "flat", i: 2 },
  { x: 60, y: 272, scale: 0.5, topic: "IS_OKUL", mouth: "smile", i: 3 },
  { x: 244, y: 292, scale: 0.62, topic: "KENDIM", mouth: "smile", i: 4 },
];

// Konuşma balonları açan sarmaşık. Süsleme olduğu için ekran okuyucudan gizli.
export function ForumHeroArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 480 420" aria-hidden className={className}>
      {VINES.map((d) => (
        <path
          key={d}
          d={d}
          pathLength={1}
          className="frm-vine"
          fill="none"
          stroke="#4d978b"
          strokeWidth="8"
          strokeLinecap="round"
        />
      ))}
      {LEAVES.map((leaf) => (
        <g key={`${leaf.x}-${leaf.y}`} transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.r})`}>
          <path className="frm-pop" style={order(leaf.i)} fill={leaf.fill} d="M0 0C-22-12-20-36 0-48 20-36 22-12 0 0z" />
        </g>
      ))}
      {BUBBLES.map((b) => (
        <g key={b.topic} data-topic={b.topic} transform={`translate(${b.x} ${b.y}) scale(${b.scale})`}>
          <g className="frm-pop" style={order(b.i)}>
            <g className="frm-sway" style={order(b.i)}>
              <path
                fill="var(--frm-c)"
                d="M-44-92h88a22 22 0 0 1 22 22v34a22 22 0 0 1-22 22H14L0 2l-14-16h-30a22 22 0 0 1-22-22v-34a22 22 0 0 1 22-22z"
              />
              <g className="frm-eyes" style={order(b.i)} fill="var(--frm-d)">
                <circle cx="-17" cy="-60" r="5" />
                <circle cx="17" cy="-60" r="5" />
              </g>
              <path d={MOUTHS[b.mouth]} fill="none" stroke="var(--frm-d)" strokeWidth="5" strokeLinecap="round" />
            </g>
          </g>
        </g>
      ))}
    </svg>
  );
}
