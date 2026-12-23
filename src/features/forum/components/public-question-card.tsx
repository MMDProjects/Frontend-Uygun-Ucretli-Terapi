"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";

import { ExpertAvatar } from "@/features/forum/components/expert-avatar";
import { TopicFace } from "@/features/forum/components/topic-face";
import { topicLabel } from "@/features/forum/topics";
import type { ForumAnswer, ForumQuestion } from "@/lib/services/forum.service";
import { cn } from "@/lib/utils";

const CLAMP_THRESHOLD = 170;

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));
}

function AnswerBubble({ answer }: { answer: ForumAnswer }) {
  const [open, setOpen] = useState(false);
  const { expertProfile: expert } = answer;
  const name = `${expert.user.firstName} ${expert.user.lastName}`.trim();
  const long = answer.content.length > CLAMP_THRESHOLD;

  return (
    <div className="frm-bubble relative rounded-[1.25rem] bg-white px-4 pb-1 pt-4">
      <div className="relative flex items-center gap-3">
        <ExpertAvatar name={name} avatarUrl={expert.avatarUrl} />
        <p className="min-w-0 flex-1 text-sm font-bold leading-snug text-foreground">
          {name}
          <span className="block text-xs font-medium text-muted-foreground">{expert.title || "Uzman yanıtı"}</span>
        </p>
        {expert.isPublished && (
          <Link
            href={`/uzmanlar/${expert.id}`}
            aria-label={`${name} profilini incele`}
            className="shrink-0 py-3 text-xs font-bold text-primary underline underline-offset-2 hover:text-primary-hover"
          >
            Profili İncele
          </Link>
        )}
      </div>
      <p className={cn("mt-2 whitespace-pre-line text-sm leading-relaxed text-foreground", long && !open && "line-clamp-3")}>
        {answer.content}
      </p>
      {long ? (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="min-h-11 text-primary hover:underline"
        >
          <span className="text-sm font-bold">{open ? "Yanıtı kısalt" : "Yanıtın tamamını oku"}</span>
        </button>
      ) : (
        <div className="h-3" />
      )}
    </div>
  );
}

export function PublicQuestionCard({ question, index }: { question: ForumQuestion; index: number }) {
  const answers = question.answers ?? [];
  return (
    <article
      data-topic={question.topic ?? "GENEL"}
      style={{ "--i": Math.min(index, 6) } as CSSProperties}
      className="frm-in frm-lift rounded-[1.75rem] bg-[var(--frm-c)] p-5 sm:p-7"
    >
      <div className="flex items-center gap-3">
        <TopicFace />
        <p className="text-[13px] font-semibold text-[var(--frm-d)]">
          <span className="block text-sm font-extrabold">{topicLabel(question.topic)}</span>
          <time dateTime={question.createdAt}>{formatDate(question.createdAt)}</time>
        </p>
      </div>
      <h3 className="mt-4 text-balance text-xl font-extrabold leading-tight tracking-tight text-[var(--frm-d)] sm:text-[1.375rem]">
        <Link href={`/forum/konu/${question.id}`} className="hover:underline">
          {question.title}
        </Link>
      </h3>
      <p className="mt-2 line-clamp-4 text-[15px] leading-relaxed text-[#3a3a3a]">{question.content}</p>
      {answers.length > 0 && (
        <div className="mt-6">
          <AnswerBubble answer={answers[0]} />
        </div>
      )}
      {answers.length > 1 && (
        <Link
          href={`/forum/konu/${question.id}`}
          className="mt-2 inline-flex min-h-11 items-center text-sm font-bold text-[var(--frm-d)] hover:underline"
        >
          {answers.length - 1} yanıt daha
        </Link>
      )}
    </article>
  );
}
