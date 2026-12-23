import Link from "next/link";

import { ExpertAvatar } from "@/features/forum/components/expert-avatar";
import { FORUM_TOPICS } from "@/features/forum/topics";
import type { AnsweringExpert } from "@/lib/services/forum.service";

// Tek uzman zaten kartlarda görünüyor; şerit en az iki uzman olunca anlamlı.
const MIN_EXPERTS = 2;

export function AnsweringExperts({ experts }: { experts: AnsweringExpert[] }) {
  if (experts.length < MIN_EXPERTS) return null;
  return (
    <section className="page-shell pt-10 lg:pt-14">
      <h2 className="text-2xl font-extrabold tracking-tight text-primary-hover sm:text-3xl">Yanıtlayan uzmanlar</h2>
      <ul className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {experts.map((expert, i) => {
          const name = `${expert.user.firstName} ${expert.user.lastName}`.trim();
          return (
            <li key={expert.id}>
              <Link
                href={`/uzmanlar/${expert.id}`}
                data-topic={FORUM_TOPICS[i % FORUM_TOPICS.length].value}
                className="frm-lift flex h-full flex-col items-center rounded-[1.375rem] bg-[var(--frm-c)] px-3 py-5 text-center text-sm font-extrabold text-foreground"
              >
                <ExpertAvatar name={name} avatarUrl={expert.avatarUrl} className="mb-2.5 size-[4.125rem] text-lg" />
                {name}
                <span className="mt-1 text-xs font-semibold text-[var(--frm-d)]">{expert.answerCount} yanıt</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
