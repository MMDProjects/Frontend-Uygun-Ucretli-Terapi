"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { useAuthStore } from "@/lib/stores/auth-store";
import { createQuestion } from "@/lib/services/forum.service";
import { FORUM_TOPICS, isForumTopic, type ForumTopic } from "@/features/forum/topics";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

// useSearchParams derlemede Suspense sınırı ister.
export default function YeniKonuPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#e6f0ee]" />}>
      <YeniKonuForm />
    </Suspense>
  );
}

function YeniKonuForm() {
  const { role } = useAuthStore();
  const router = useRouter();

  const searchParams = useSearchParams();
  const topicParam = searchParams.get("konu");

  const [topic, setTopic] = useState<ForumTopic | null>(isForumTopic(topicParam) ? topicParam : null);
  const [title, setTitle] = useState((searchParams.get("baslik") ?? "").slice(0, 200));
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (role !== "danisan") {
    const qs = searchParams.toString();
    const returnTo = `/forum/yeni-konu${qs ? `?${qs}` : ""}`;
    return (
      <div className="bg-[#e6f0ee] py-16 !pt-0">
        <div className="page-shell flex justify-center">
          <div className="rounded-[2rem] border border-border/60 bg-white p-10 text-center shadow-sm">
            <p className="text-lg font-semibold text-primary-hover">
              {role === null ? "Soru sormak için kayıt olun" : "Bu sayfaya erişemezsiniz"}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {role === null
                ? "Soru-Cevap bölümünde soru sorabilmek için ücretsiz hesap oluşturmanız gerekiyor."
                : "Yeni konu açmak için danışan hesabıyla giriş yapmanız gerekiyor."}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              {role === null && (
                <Link href="/kayit" className="inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primary-hover">
                  Ücretsiz Kayıt Ol
                </Link>
              )}
              <Link href={`/giris?redirect=${encodeURIComponent(returnTo)}`} className="inline-flex h-10 items-center rounded-full border border-border px-5 text-sm font-medium text-muted-foreground transition hover:bg-muted">
                Giriş Yap
              </Link>
              <Link href="/forum" className="inline-flex h-10 items-center rounded-full border border-border px-5 text-sm font-medium text-muted-foreground transition hover:bg-muted">
                Geri Dön
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!topic) { setError("Lütfen bir konu seçin."); return; }
    if (title.trim().length < 5) { setError("Başlık en az 5 karakter olmalıdır."); return; }
    if (content.trim().length < 20) { setError("Açıklama en az 20 karakter olmalıdır."); return; }

    setSubmitting(true);
    try {
      await createQuestion({ title: title.trim(), content: content.trim(), topic });
      toast.success("Sorunuz alındı. Uzman yanıtladığında forumda yayınlanacak.");
      router.push("/forum");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Bir hata oluştu. Lütfen tekrar deneyin.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-[#e6f0ee] !pt-0">
      <section className="section-shell !pt-28 relative overflow-hidden sm:!pt-32 border-b border-border/70 bg-[#cce1de]">
        <div className="page-shell">
          <Link href="/forum" className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition hover:text-primary">
            <ArrowLeft className="size-4" />
            Tüm Konular
          </Link>
          <div className="max-w-xl space-y-3">
            <h1 className="text-balance text-4xl font-semibold tracking-tight text-primary-hover sm:text-5xl">
              Yeni Soru Sor
            </h1>
            <p className="text-base leading-relaxed text-muted-foreground sm:text-lg sm:leading-8">
              Sorunuzu açıklayın, uzmanlarımız yanıtlasın
            </p>
          </div>
        </div>
      </section>

      <div className="page-shell max-w-2xl py-8">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-[2rem] border border-border/60 bg-white p-6 shadow-sm lg:rounded-[2.25rem] lg:p-8"
        >
          <div className="space-y-5">
            {/* Konu */}
            <fieldset>
              <legend className="mb-2 text-sm font-semibold text-primary-hover">
                Konu <span className="text-destructive">*</span>
              </legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {FORUM_TOPICS.map(({ value, label, Icon }) => (
                  <label
                    key={value}
                    data-topic={value}
                    className={cn(
                      "flex min-h-12 cursor-pointer items-center gap-2 rounded-xl bg-[var(--frm-c)] px-3 text-[13px] font-bold leading-tight text-[var(--frm-d)] transition-shadow",
                      "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2",
                      topic === value && "shadow-[inset_0_0_0_2.5px_var(--frm-d)]",
                    )}
                  >
                    <input
                      type="radio"
                      name="topic"
                      value={value}
                      checked={topic === value}
                      onChange={() => setTopic(value)}
                      className="sr-only"
                    />
                    <Icon className="size-5 shrink-0" strokeWidth={1.9} aria-hidden />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>

            {/* Başlık */}
            <div className="space-y-1.5">
              <label htmlFor="title" className="block text-sm font-semibold text-primary-hover">
                Soru Başlığı <span className="text-destructive">*</span>
              </label>
              <input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Örn: Sosyal kaygı ile nasıl başa çıkabilirim?"
                maxLength={200}
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary/40 focus:outline-none focus:ring-2 focus:ring-ring/25"
              />
              <p className="text-right text-xs text-muted-foreground">{title.length}/200</p>
            </div>

            {/* İçerik */}
            <div className="space-y-1.5">
              <label htmlFor="content" className="block text-sm font-semibold text-primary-hover">
                Açıklama <span className="text-destructive">*</span>
              </label>
              <textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Durumunuzu, ne zamandır yaşadığınızı ve neye ihtiyaç duyduğunuzu açıklayın..."
                rows={6}
                className="w-full resize-none rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary/40 focus:outline-none focus:ring-2 focus:ring-ring/25"
              />
              <p className="text-right text-xs text-muted-foreground">{content.length} karakter</p>
            </div>

            {/* Gizlilik notu */}
            <div className="rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
              <span className="font-semibold text-primary">Gizlilik:</span>{" "}
              Sorunuz admin onayından geçtikten sonra bir uzmana atanır. Uzman yanıtladığında herkese açık olarak yayınlanır.
            </div>

            {error && (
              <p className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 border-t border-border/50 pt-4">
              <Link href="/forum" className="inline-flex h-10 items-center rounded-full border border-border px-5 text-sm font-medium text-muted-foreground transition hover:bg-muted">
                İptal
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover disabled:opacity-60"
              >
                {submitting ? (
                  <><span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />Gönderiliyor...</>
                ) : "Soruyu Gönder"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
