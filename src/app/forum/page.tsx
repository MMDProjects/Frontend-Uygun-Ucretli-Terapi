"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  MessageCircle, Clock, Check,
  Search, ArrowDownWideNarrow,
  ChevronLeft, ChevronRight, PenLine, Trash2, Loader2,
} from "lucide-react";
import * as Popover from "@radix-ui/react-popover";

import { useAuthStore } from "@/lib/stores/auth-store";
import { toast } from "sonner";
import {
  getForumQuestions,
  getAssignedQuestions,
  getMyQuestions,
  deleteQuestion,
  getAnsweringExperts,
  type AnsweringExpert,
  type ForumQuestion,
  type AssignedQuestion,
  type MyQuestion,
} from "@/lib/services/forum.service";
import { AnsweringExperts } from "@/features/forum/components/answering-experts";
import { ForumHeroArt } from "@/features/forum/components/forum-hero-art";
import { PublicQuestionCard } from "@/features/forum/components/public-question-card";
import { StarterIdeas } from "@/features/forum/components/starter-ideas";
import { TopicFace } from "@/features/forum/components/topic-face";
import { TopicGrid } from "@/features/forum/components/topic-grid";
import { askHref, topicLabel, type ForumTopic } from "@/features/forum/topics";
import { cn } from "@/lib/utils";

type ForumTab = "public" | "assigned" | "myquestions";

const ITEMS_PER_PAGE = 15;

type SortKey = "newest" | "oldest" | "most-replies";
const SORT_LABELS: Record<SortKey, string> = {
  newest: "En yeni",
  oldest: "En eski",
  "most-replies": "En çok yanıt",
};

function formatDateShort(iso: string) {
  return new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));
}

function QuestionCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-[2rem] border border-border/60 bg-white shadow-sm lg:rounded-[2.25rem]">
      <div className="flex items-start gap-3 p-5 pb-4">
        <div className="size-10 shrink-0 rounded-full bg-muted shimmer" />
        <div className="min-w-0 flex-1 space-y-2">
          <div className="h-3 w-32 rounded bg-muted shimmer" />
          <div className="h-4 w-3/4 rounded bg-muted shimmer" />
          <div className="h-3 w-full rounded bg-muted shimmer" />
          <div className="h-3 w-2/3 rounded bg-muted shimmer" />
        </div>
      </div>
    </div>
  );
}

function AssignedQuestionCard({ q }: { q: AssignedQuestion }) {
  const answered = q.status === "CEVAPLANDI";
  return (
    <article className="overflow-hidden rounded-[2rem] border border-border/60 bg-white shadow-sm transition hover:border-primary/30 hover:shadow-md lg:rounded-[2.25rem]">
      <div className="flex items-start gap-3 p-5 pb-4">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#e6f0ee] text-sm font-bold text-primary-hover">
          <MessageCircle className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            <span className={cn(
              "rounded-full border px-2 py-0.5 font-semibold text-[10px]",
              answered
                ? "border-green-200 bg-green-50 text-green-700"
                : "border-amber-200 bg-amber-50 text-amber-700"
            )}>
              {answered ? "Yanıtladım" : "Yanıt Bekliyor"}
            </span>
            {q.topic && (
              <span data-topic={q.topic} className="rounded-full bg-[var(--frm-c)] px-2 py-0.5 text-[10px] font-semibold text-[var(--frm-d)]">
                {topicLabel(q.topic)}
              </span>
            )}
            <span>·</span>
            <span className="flex items-center gap-1">
              <Clock className="size-3" />
              {new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short", year: "numeric" }).format(new Date(q.createdAt))}
            </span>
          </div>
          <Link href={`/forum/konu/${q.id}`} className="group mt-1 block">
            <h2 className="font-semibold text-foreground transition group-hover:text-primary">{q.title}</h2>
          </Link>
          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{q.content}</p>
        </div>
      </div>
      <div className="border-t border-border/40 px-5 py-3">
        <Link
          href={`/forum/konu/${q.id}`}
          className="inline-flex items-center gap-1 text-xs font-medium text-primary transition hover:text-primary-hover"
        >
          <MessageCircle className="size-3.5" />
          {answered ? "Cevabı görüntüle" : "Cevapla"}
        </Link>
      </div>
    </article>
  );
}

const STATUS_LABELS: Record<MyQuestion["status"], { label: string; className: string }> = {
  ONAY_BEKLIYOR: { label: "Onay Bekliyor", className: "border-amber-200 bg-amber-50 text-amber-700" },
  ATANDI: { label: "Uzmana Atandı", className: "border-blue-200 bg-blue-50 text-blue-700" },
  CEVAPLANDI: { label: "Yanıtlandı", className: "border-green-200 bg-green-50 text-green-700" },
};

function MyQuestionCard({ q, onDelete }: { q: MyQuestion; onDelete: (id: string) => void }) {
  const [deleting, setDeleting] = useState(false);
  const s = STATUS_LABELS[q.status];

  async function handleDelete() {
    if (!confirm("Bu soruyu silmek istediğinizden emin misiniz?")) return;
    setDeleting(true);
    try {
      await deleteQuestion(q.id);
      onDelete(q.id);
      toast.success("Soru silindi.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Soru silinemedi");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <article className="overflow-hidden rounded-[2rem] border border-border/60 bg-white shadow-sm lg:rounded-[2.25rem]">
      <div className="flex items-start gap-3 p-5 pb-4">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#e6f0ee] text-sm font-bold text-primary-hover">
          <MessageCircle className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            <span className={cn("rounded-full border px-2 py-0.5 font-semibold text-[10px]", s.className)}>
              {s.label}
            </span>
            {q.topic && (
              <span data-topic={q.topic} className="rounded-full bg-[var(--frm-c)] px-2 py-0.5 text-[10px] font-semibold text-[var(--frm-d)]">
                {topicLabel(q.topic)}
              </span>
            )}
            <span>·</span>
            <span className="flex items-center gap-1">
              <Clock className="size-3" />
              {formatDateShort(q.createdAt)}
            </span>
          </div>
          <h2 className="mt-1 font-semibold text-foreground">{q.title}</h2>
          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{q.content}</p>
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-border/40 px-5 py-3">
        <Link
          href={`/forum/konu/${q.id}`}
          className="inline-flex items-center gap-1 text-xs font-medium text-primary transition hover:text-primary-hover"
        >
          <MessageCircle className="size-3.5" />
          Görüntüle
        </Link>
        {q.status === "ONAY_BEKLIYOR" && (
          <button
            type="button"
            disabled={deleting}
            onClick={handleDelete}
            className="inline-flex items-center gap-1 rounded-xl border border-destructive/30 px-3 py-1 text-xs font-medium text-destructive transition hover:bg-destructive/5 disabled:opacity-50"
          >
            {deleting ? <Loader2 className="size-3 animate-spin" /> : <Trash2 className="size-3" />}
            Sil
          </button>
        )}
      </div>
    </article>
  );
}

export default function ForumPage() {
  const { role } = useAuthStore();

  const [activeTab, setActiveTab] = useState<ForumTab>("public");

  const [questions, setQuestions] = useState<ForumQuestion[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [topic, setTopic] = useState<ForumTopic | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [experts, setExperts] = useState<AnsweringExpert[]>([]);

  const [assigned, setAssigned] = useState<AssignedQuestion[]>([]);
  const [assignedLoading, setAssignedLoading] = useState(false);
  const [assignedError, setAssignedError] = useState("");

  const [myQuestions, setMyQuestions] = useState<MyQuestion[]>([]);
  const [myQuestionsLoading, setMyQuestionsLoading] = useState(false);

  const [query, setQuery] = useState("");
  const [inputValue, setInputValue] = useState("");
  const [sort, setSort] = useState<SortKey>("newest");

  useEffect(() => {
    // Konu hızlı değişirse önceki isteğin cevabı yenisini ezmesin.
    let stale = false;
    setLoading(true);
    setError("");
    getForumQuestions(page, ITEMS_PER_PAGE, topic)
      .then((res) => {
        if (stale) return;
        setQuestions(res.data);
        setTotal(res.total);
      })
      .catch((e: Error) => { if (!stale) setError(e.message); })
      .finally(() => { if (!stale) setLoading(false); });
    return () => { stale = true; };
  }, [page, topic, reloadKey]);

  useEffect(() => {
    // Şerit yüklenemezse sayfa onsuz da çalışır.
    getAnsweringExperts().then(setExperts).catch(() => setExperts([]));
  }, []);

  useEffect(() => {
    if (role !== "danisan" || activeTab !== "myquestions") return;
    setMyQuestionsLoading(true);
    getMyQuestions()
      .then(setMyQuestions)
      .catch(() => toast.error("Sorularınız yüklenemedi."))
      .finally(() => setMyQuestionsLoading(false));
  }, [role, activeTab]);

  useEffect(() => {
    if (role !== "uzman" || activeTab !== "assigned") return;
    setAssignedLoading(true);
    setAssignedError("");
    getAssignedQuestions()
      .then(setAssigned)
      .catch((e: Error) => setAssignedError(e.message))
      .finally(() => setAssignedLoading(false));
  }, [role, activeTab]);

  const totalPages = Math.max(1, Math.ceil(total / ITEMS_PER_PAGE));

  const filtered = useMemo(() => {
    let result = [...questions];
    if (query) {
      const q = query.toLowerCase();
      result = result.filter(
        (t) => t.title.toLowerCase().includes(q) || t.content.toLowerCase().includes(q)
      );
    }
    result.sort((a, b) => {
      if (sort === "oldest") return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      if (sort === "most-replies") return (b.answers?.length ?? 0) - (a.answers?.length ?? 0);
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
    return result;
  }, [questions, query, sort]);

  const hasActiveFilters = query || topic || sort !== "newest";
  const canAsk = role === "danisan" || role === null;

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setQuery(inputValue.trim());
  }

  function clearFilters() {
    setQuery("");
    setInputValue("");
    setSort("newest");
    selectTopic(null);
  }

  function selectTopic(next: ForumTopic | null) {
    setTopic(next);
    setPage(1);
  }

  return (
    <>
      {/* Hero */}
      <section className="overflow-hidden bg-[#014a3e] text-white">
        <div className="page-shell grid items-end gap-x-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="frm-in pb-4 lg:self-center lg:pb-16">
            <h1 className="text-balance text-[2.375rem] font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.5rem]">
              İçinizde kalmasın, bir uzmana sorun
            </h1>
            <p className="mt-4 max-w-[44ch] text-base leading-relaxed text-[#d5e9e5] sm:text-lg">
              Aklınızdakini yazın; sorunuz uzmanlarımızdan birine iletilir, yanıtı burada okursunuz.
            </p>
            {canAsk && (
              <Link
                href={askHref()}
                className="mt-6 inline-flex min-h-13 items-center gap-2.5 rounded-full bg-[#ffd45c] px-7 text-base font-bold text-[#3b2b00] transition hover:bg-[#ffe08a] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#014a3e]"
              >
                <PenLine className="size-5" aria-hidden />
                Soru sorun
              </Link>
            )}
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-[#d5e9e5]">
              {["Adınız sitede görünmez", "Yalnızca uzmanlar yanıtlar"].map((fact) => (
                <li key={fact} className="flex items-center gap-1.5">
                  <Check className="size-4" strokeWidth={2.5} aria-hidden />
                  {fact}
                </li>
              ))}
            </ul>
            {role === "danisan" && (
              <div className="mt-7 flex w-fit gap-1 rounded-full bg-white/15 p-1">
                {([["public", "Tüm Sorular"], ["myquestions", "Sorularım"]] as [ForumTab, string][]).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={activeTab === key}
                    onClick={() => setActiveTab(key)}
                    className={cn(
                      "min-h-10 rounded-full px-5 transition",
                      activeTab === key ? "bg-white text-primary-hover" : "text-white hover:bg-white/15",
                    )}
                  >
                    <span className="text-sm font-semibold">{label}</span>
                  </button>
                ))}
              </div>
            )}
            {role === "uzman" && (
              <div className="mt-7 flex w-fit gap-1 rounded-full bg-white/15 p-1">
                {([["public", "Tüm Sorular"], ["assigned", "Bana Atanan"]] as [ForumTab, string][]).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={activeTab === key}
                    onClick={() => setActiveTab(key)}
                    className={cn(
                      "min-h-10 rounded-full px-5 transition",
                      activeTab === key ? "bg-white text-primary-hover" : "text-white hover:bg-white/15",
                    )}
                  >
                    <span className="text-sm font-semibold">{label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <ForumHeroArt className="mx-auto w-full max-w-[27.5rem] lg:mr-0 lg:max-w-[31rem]" />
        </div>
      </section>

      {/* Bana Atanan — sadece uzman */}
      {activeTab === "assigned" && (
        <div className="bg-[#e6f0ee]">
          <div className="page-shell py-6">
            {assignedLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => <QuestionCardSkeleton key={i} />)}
              </div>
            ) : assignedError ? (
              <div className="flex flex-col items-center gap-4 py-20 text-center">
                <p className="font-semibold text-destructive">{assignedError}</p>
                <button
                  type="button"
                  onClick={() => setActiveTab("assigned")}
                  className="inline-flex h-10 items-center rounded-full border border-border bg-white px-5 text-sm font-semibold text-foreground transition hover:bg-muted"
                >
                  Tekrar Dene
                </button>
              </div>
            ) : assigned.length === 0 ? (
              <div className="flex flex-col items-center gap-4 py-20 text-center">
                <MessageCircle className="size-12 text-muted-foreground" />
                <p className="font-semibold">Henüz size atanmış soru yok</p>
              </div>
            ) : (
              <div className="space-y-3">
                {assigned.map((q) => (
                  <AssignedQuestionCard key={q.id} q={q} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sorularım — danışan */}
      {activeTab === "myquestions" && (
        <div className="bg-[#e6f0ee]">
          <div className="page-shell py-6">
            {myQuestionsLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => <QuestionCardSkeleton key={i} />)}
              </div>
            ) : myQuestions.length === 0 ? (
              <div className="flex flex-col items-center gap-4 py-20 text-center">
                <MessageCircle className="size-12 text-muted-foreground" />
                <p className="font-semibold">Henüz soru sormadınız</p>
                <Link href="/forum/yeni-konu" className="inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primary-hover">
                  İlk soruyu sor
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {myQuestions.map((q) => (
                  <MyQuestionCard
                    key={q.id}
                    q={q}
                    onDelete={(id) => setMyQuestions((prev) => prev.filter((x) => x.id !== id))}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tüm Sorular listesi */}
      {activeTab === "public" && (
      <div className="bg-white pb-10">
        <div className="page-shell pt-9 lg:pt-12">
          <h2 className="mb-4 text-balance text-2xl font-extrabold tracking-tight text-primary-hover sm:text-3xl">
            Ne hakkında konuşmak istersiniz?
          </h2>
          <TopicGrid selected={topic} onSelect={selectTopic} />

          <div className="mb-5 mt-10 grid items-center gap-3 lg:mt-13 lg:grid-cols-[1fr_26rem]">
            <h2 className="text-2xl font-extrabold tracking-tight text-primary-hover sm:text-3xl">
              {topic ? topicLabel(topic) : "Yanıtlanan sorular"}
            </h2>
            <div className="flex items-center gap-2">
              <form className="min-w-0 flex-1" onSubmit={handleSearch} role="search" aria-label="Forum konularında ara">
                <div className="flex min-h-12 items-center rounded-full border border-border bg-white pl-5 pr-1 focus-within:border-primary focus-within:ring-2 focus-within:ring-ring/25">
                  <label className="sr-only" htmlFor="forum-search">Sorularda ara</label>
                  <input
                    id="forum-search"
                    type="search"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Sorularda ara"
                    autoComplete="off"
                    className="w-full min-w-0 border-0 bg-transparent text-[15px] text-foreground outline-none placeholder:text-muted-foreground"
                  />
                  <button
                    type="submit"
                    aria-label="Ara"
                    className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-white transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Search className="size-4.5" aria-hidden />
                  </button>
                </div>
              </form>
            {/* Sıralama */}
            <Popover.Root modal={false}>
              <Popover.Trigger asChild>
                <button
                  type="button"
                  className={cn(
                    "flex size-12 shrink-0 items-center justify-center rounded-full border border-border bg-white text-primary transition-colors hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    sort !== "newest" && "border-primary bg-primary/10 text-primary-hover",
                  )}
                  aria-label="Sırala"
                >
                  <ArrowDownWideNarrow className="size-5" strokeWidth={2} aria-hidden />
                </button>
              </Popover.Trigger>
              <Popover.Portal>
                <Popover.Content
                  side="bottom" align="end" sideOffset={10} collisionPadding={16}
                  className="z-[60] w-[min(calc(100vw-2rem),18rem)] rounded-[var(--radius)] border border-border/80 bg-card p-4 shadow-xl outline-none"
                >
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm font-semibold text-foreground">Sırala</p>
                      <p className="text-xs text-muted-foreground">Listeleme biçimini seçin.</p>
                    </div>
                    <div className="space-y-2">
                      {(["newest", "oldest", "most-replies"] as SortKey[]).map((key) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setSort(key)}
                          className={cn(
                            "w-full rounded-xl border px-3 py-2 text-left text-sm transition",
                            sort === key
                              ? "border-primary bg-muted text-primary-hover"
                              : "border-border bg-background text-foreground hover:bg-muted/60"
                          )}
                        >
                          {SORT_LABELS[key]}
                        </button>
                      ))}
                    </div>
                  </div>
                </Popover.Content>
              </Popover.Portal>
            </Popover.Root>
            </div>
          </div>

          {hasActiveFilters && !loading && (
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                <strong className="text-foreground">{filtered.length}</strong> soru bulundu
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-medium text-primary transition hover:text-primary-hover"
              >
                Filtreleri temizle
              </button>
            </div>
          )}

          {loading ? (
            <div className="grid gap-4 lg:grid-cols-2">
              {Array.from({ length: 4 }).map((_, i) => <QuestionCardSkeleton key={i} />)}
            </div>
          ) : error ? (
            <div className="flex flex-col items-center gap-4 py-20 text-center">
              <p className="font-semibold text-destructive">{error}</p>
              <button
                type="button"
                onClick={() => setReloadKey((k) => k + 1)}
                className="inline-flex h-10 items-center rounded-full border border-border bg-white px-5 text-sm font-semibold text-foreground transition hover:bg-muted"
              >
                Tekrar Dene
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-4 rounded-[1.75rem] bg-[#f4f9f7] px-5 py-14 text-center">
              <div data-topic={topic ?? "GENEL"}><TopicFace smiling={!query} className="size-16" /></div>
              <p className="max-w-md font-semibold">
                {query
                  ? "Aramanıza uygun soru bulunamadı."
                  : canAsk
                    ? "Burada henüz yanıtlanmış soru yok. İlk soruyu siz sorabilirsiniz."
                    : "Burada henüz yanıtlanmış soru yok."}
              </p>
              {query ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex min-h-11 items-center rounded-full border border-border bg-white px-5 text-sm font-semibold text-foreground transition hover:bg-muted"
                >
                  Filtreleri temizle
                </button>
              ) : canAsk ? (
                <Link href={askHref({ topic: topic ?? undefined })} className="inline-flex min-h-11 items-center rounded-full bg-primary px-6 text-sm font-semibold text-white transition hover:bg-primary-hover">
                  Soru sorun
                </Link>
              ) : null}
            </div>
          ) : (
            <>
              <div className="grid items-start gap-4 lg:grid-cols-2 lg:gap-5">
                {filtered.map((q, i) => <PublicQuestionCard key={q.id} question={q} index={i} />)}
                {canAsk && (
                  <div
                    data-topic="GENEL"
                    className="flex h-full flex-col items-start justify-center gap-3 rounded-[1.75rem] border-[2.5px] border-dashed !border-[#4d978b] bg-[#f4f9f7] p-6 sm:p-9"
                  >
                    <TopicFace smiling className="size-[4.25rem]" />
                    <h3 className="text-balance text-xl font-extrabold leading-tight text-primary-hover sm:text-[1.375rem]">
                      Sıradaki soru sizinki olabilir
                    </h3>
                    <p className="text-[15px] leading-relaxed text-muted-foreground">
                      Sorunuzu tam olarak tarif edemeseniz de yazabilirsiniz.
                    </p>
                    <Link
                      href={askHref({ topic: topic ?? undefined })}
                      className="mt-1 inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-6 text-[15px] font-bold text-white transition hover:bg-primary-hover"
                    >
                      <PenLine className="size-4.5" aria-hidden />
                      Soru sorun
                    </Link>
                  </div>
                )}
              </div>

              {totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="flex size-10 items-center justify-center rounded-full border border-border bg-white text-sm text-foreground shadow-sm transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Önceki sayfa"
                  >
                    <ChevronLeft className="size-4" />
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
                    .reduce<(number | "…")[]>((acc, p, idx, arr) => {
                      if (idx > 0 && typeof arr[idx - 1] === "number" && (p as number) - (arr[idx - 1] as number) > 1) acc.push("…");
                      acc.push(p);
                      return acc;
                    }, [])
                    .map((item, idx) =>
                      item === "…" ? (
                        <span key={`e-${idx}`} className="flex size-10 items-center justify-center text-sm text-muted-foreground">…</span>
                      ) : (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setPage(item as number)}
                          className={cn(
                            "flex size-10 items-center justify-center rounded-full border text-sm font-medium shadow-sm transition",
                            page === item ? "border-primary bg-primary text-white" : "border-border bg-white text-foreground hover:bg-muted"
                          )}
                          aria-label={`Sayfa ${item}`}
                          aria-current={page === item ? "page" : undefined}
                        >
                          {item}
                        </button>
                      )
                    )
                  }

                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="flex size-10 items-center justify-center rounded-full border border-border bg-white text-sm text-foreground shadow-sm transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Sonraki sayfa"
                  >
                    <ChevronRight className="size-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {canAsk && <div className="mt-10 lg:mt-14"><StarterIdeas /></div>}
        <AnsweringExperts experts={experts} />
        <p className="page-shell pt-9 text-center text-[13px] leading-relaxed text-muted-foreground">
          Forum acil destek hattı değildir. Kendinizin ya da bir başkasının güvenliği tehlikedeyse 112&apos;yi arayın.
        </p>
      </div>
      )}
    </>
  );
}
