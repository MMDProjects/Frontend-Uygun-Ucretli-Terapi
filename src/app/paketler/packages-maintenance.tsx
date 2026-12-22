import type { CSSProperties } from "react";
import Link from "next/link";
import { ScrollToMaintenance } from "./scroll-to-maintenance";

// Tahmini dönüş etiketi. Tarih belli değilse null yapın; etiket gizlenir.
const MAINTENANCE_ETA: string | null = "Ocak 2027";

const MAINTENANCE_TARGET_ID = "paketler-bakim";

const SWAP_WORDS = ["yenileniyor", "sadeleşiyor", "hazırlanıyor"];

const SPARKS: CSSProperties[] = [
  { left: "8%", top: 22, animationDelay: "0.2s" },
  { right: "9%", top: 58, width: 14, height: 14, animationDelay: "1.1s" },
  { left: "22%", top: 150, width: 8, height: 8, animationDelay: "1.9s" },
  { right: "24%", top: 8, animationDelay: "2.5s" },
];

function step(i: number): CSSProperties {
  return { "--i": i } as CSSProperties;
}

function GhostCard({ variant }: { variant: 1 | 2 | 3 }) {
  return (
    <div className={`pkgm-ghost pkgm-ghost-${variant}`}>
      <span />
      <span />
      <span />
      <span />
      <span />
      <span />
    </div>
  );
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="size-[18px] shrink-0" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.300-1.200l-.300-.200-3 .800.800-2.900-.200-.300A8.200 8.200 0 1 1 12 20.200Zm4.500-6.100c-.200-.100-1.500-.700-1.700-.800s-.400-.100-.600.100-.700.800-.800 1-.300.200-.500.100a6.700 6.700 0 0 1-3.300-2.900c-.300-.400.300-.400.700-1.300.100-.200 0-.300 0-.500l-.800-1.800c-.200-.500-.400-.400-.600-.400h-.500a1 1 0 0 0-.700.300 2.900 2.900 0 0 0-.900 2.200 5 5 0 0 0 1.100 2.700 11.600 11.600 0 0 0 4.400 3.900c1.600.700 2.300.800 3.100.600a2.600 2.600 0 0 0 1.700-1.200 2.100 2.100 0 0 0 .200-1.200c-.100-.100-.300-.200-.500-.300Z" />
    </svg>
  );
}

export function PackagesMaintenance({ whatsappHref }: { whatsappHref: string }) {
  return (
    <>
      <ScrollToMaintenance targetId={MAINTENANCE_TARGET_ID} />

      {/* Hero */}
      <section className="section-shell relative overflow-hidden border-b border-border/70 bg-[#cce1de]">
        <div className="page-shell">
          <div className="max-w-3xl space-y-4">
            <h1
              className="pkgm-rise text-balance text-4xl font-semibold tracking-tight text-primary-hover sm:text-5xl"
              style={step(0)}
            >
              Paketler
            </h1>
            <p
              className="pkgm-rise text-base leading-relaxed text-muted-foreground sm:text-lg sm:leading-8"
              style={step(1)}
            >
              Yeni paketlerimiz hazırlanıyor.
            </p>
          </div>
        </div>
      </section>

      {/* Bakım bildirimi */}
      <section className="pkgm-body pb-14 pt-8 sm:pb-20 sm:pt-12">
        <div className="pkgm-grid" aria-hidden="true" />
        <div className="pkgm-glow" aria-hidden="true" />

        <div id={MAINTENANCE_TARGET_ID} className="page-shell">
          <div className="pkgm-deck" aria-hidden="true">
            {SPARKS.map((style, i) => (
              <svg key={i} viewBox="0 0 10 10" fill="currentColor" className="pkgm-spark" style={style}>
                <path d="M5 0l1.200 3.800L10 5 6.200 6.200 5 10 3.800 6.200 0 5l3.800-1.200Z" />
              </svg>
            ))}
            <GhostCard variant={1} />
            <GhostCard variant={3} />
            <GhostCard variant={2} />
          </div>

          <div className="pkgm-card pkgm-rise" style={step(6)}>
            <div className="pkgm-card-inner text-center">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.08em] text-primary">
                <span className="pkgm-ping" aria-hidden="true" />
                Çok yakında
              </span>

              <h2 className="mt-3 text-balance text-xl font-bold leading-snug text-primary-hover sm:text-2xl">
                Paketlerimiz{" "}
                <span className="pkgm-swap" aria-hidden="true">
                  {SWAP_WORDS.map((word) => (
                    <span key={word}>{word}</span>
                  ))}
                </span>
                <span className="sr-only">yenileniyor</span>
              </h2>

              <p className="mx-auto mt-3 max-w-[42ch] text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
                Seans paketlerimizi sizin için daha anlaşılır hale getiriyoruz. Bu sırada
                uzmanlarımızı inceleyebilir, sorularınızı bize WhatsApp&apos;tan yazabilirsiniz.
              </p>

              <div className="mx-auto mt-5 max-w-[340px]">
                <div className="pkgm-track" aria-hidden="true">
                  <div className="pkgm-fill" />
                </div>
                <div className="mt-2 flex justify-between gap-3 text-xs text-muted-foreground">
                  <span>Hazırlık sürüyor</span>
                  {MAINTENANCE_ETA && (
                    <span className="font-semibold text-primary-hover">
                      Tahmini dönüş: {MAINTENANCE_ETA}
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-4 flex justify-center">
                <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-[#e6f0ee] px-3 py-1.5 text-xs font-semibold text-primary-hover">
                  <span className="size-[7px] rounded-full bg-primary" aria-hidden="true" />
                  İlk tanışma görüşmesi ücretsiz
                </span>
              </div>

              <div className="mt-6 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pkgm-btn pkgm-btn-shine inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-white shadow-[0_10px_22px_-12px_rgba(1,106,89,0.9)] hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:w-auto"
                >
                  <WhatsAppIcon />
                  WhatsApp&apos;tan Yazın
                </a>
                <Link
                  href="/uzmanlar"
                  className="pkgm-btn inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-full border border-primary bg-white px-6 text-sm font-semibold text-primary hover:bg-[#e6f0ee] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:w-auto"
                >
                  Uzmanları İncele
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
