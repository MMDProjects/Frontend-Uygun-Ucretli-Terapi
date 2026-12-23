import Link from "next/link";

import { askHref, FORUM_STARTERS } from "@/features/forum/topics";

function Ideas({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul aria-hidden={hidden || undefined} className={hidden ? "frm-track-copy flex gap-3" : "flex gap-3 frm-track-list"}>
      {FORUM_STARTERS.map((s) => (
        <li key={s.title}>
          <Link
            href={askHref(s)}
            data-topic={s.topic}
            tabIndex={hidden ? -1 : undefined}
            className="flex min-h-12 items-center whitespace-nowrap rounded-[1.25rem] rounded-bl-md bg-[var(--frm-c)] px-4.5 text-[15px] font-bold text-[var(--frm-d)] transition-colors hover:bg-[var(--frm-s)]"
          >
            {s.title}
          </Link>
        </li>
      ))}
    </ul>
  );
}

// Kayan örnek başlıklar; tıklanınca soru formu bu başlıkla açılır.
export function StarterIdeas() {
  return (
    <section className="frm-ideas overflow-hidden bg-[#e6f0ee] py-9 lg:py-11">
      <h2 className="page-shell text-balance text-2xl font-extrabold tracking-tight text-primary-hover sm:text-3xl">
        Nereden başlayacağınızı bilmiyorsanız
      </h2>
      <div className="frm-track mt-5 flex w-max gap-3 pl-4">
        <Ideas />
        <Ideas hidden />
      </div>
    </section>
  );
}
