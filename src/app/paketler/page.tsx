import type { Metadata } from "next";
import type React from "react";
import { Check, Wrench } from "lucide-react";
import { getPackages, getSss } from "@/lib/services/public.service";
import type { ApiPackage } from "@/lib/services/public.service";
import { cn } from "@/lib/utils";

// Bakım modu: false yapıldığında paket listesi ve fiyatlar yeniden yayına girer.
const PACKAGES_MAINTENANCE: boolean = true;

const PACKAGES_WHATSAPP_HREF =
  "https://wa.me/905309172590?text=" +
  encodeURIComponent("Merhaba, paketler hakkında bilgi almak istiyorum.");

const MAINTENANCE_DESCRIPTION =
  "Yeçamer danışmanlık paketleri sayfası şu anda güncelleniyor.";

export const metadata: Metadata = {
  title: "Paketler",
  description: PACKAGES_MAINTENANCE
    ? MAINTENANCE_DESCRIPTION
    : "Yeçamer danışmanlık paketleri ve fiyatları. Seans sayısına göre şeffaf fiyatlandırma. Ücretsiz ön görüşme ile başlayın.",
  alternates: {
    canonical: "/paketler",
  },
  openGraph: {
    title: "Paketler | Yeçamer",
    description: PACKAGES_MAINTENANCE
      ? MAINTENANCE_DESCRIPTION
      : "Yeçamer danışmanlık paketleri ve fiyatları. Şeffaf fiyatlandırma.",
    url: "https://yecamer.com.tr/paketler",
  },
};
import Link from "next/link";
import { SssSection } from "@/components/common/sss-section";

export const revalidate = 0;

function parseFeatures(description: string): string[] {
  return description
    .split("\n")
    .map((l) => l.replace(/^[-•*]\s+/, "").trim())
    .filter(Boolean);
}

function PackageCard({
  pkg,
  highlighted,
}: {
  pkg: ApiPackage;
  highlighted: boolean;
}) {
  const price = Number(pkg.price);
  const priceLabel = price
    ? price.toLocaleString("tr-TR", {
        style: "currency",
        currency: "TRY",
        maximumFractionDigits: 0,
      })
    : "—";

  const features = parseFeatures(pkg.description);

  return (
    <article
      className={cn(
        "relative flex h-full flex-col rounded-2xl border p-5 transition-shadow",
        highlighted
          ? "border-primary bg-primary text-white shadow-xl"
          : "border-border/60 bg-white text-foreground shadow-sm hover:shadow-md",
      )}
    >
      {highlighted && (
        <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-4 py-1 text-xs font-bold tracking-wide text-primary shadow-sm">
          En Popüler
        </span>
      )}

      {/* Seans badge */}
      <span
        className={cn(
          "w-fit rounded-full px-3 py-1 text-xs font-semibold",
          highlighted
            ? "bg-white/20 text-white"
            : "bg-muted text-primary-hover",
        )}
      >
        {pkg.sessionCount} Seans
      </span>

      {/* Paket adı */}
      <h3
        className={cn(
          "mt-3 text-lg font-bold leading-snug",
          highlighted ? "text-white" : "text-primary-hover",
        )}
      >
        {pkg.name}
      </h3>

      {/* Fiyat */}
      <p
        className={cn(
          "mt-2 text-3xl font-bold tracking-tight",
          highlighted ? "text-white" : "text-primary",
        )}
      >
        {priceLabel}
      </p>

      {/* Ayraç */}
      <div
        className={cn(
          "my-4 h-px w-full",
          highlighted ? "bg-white/20" : "bg-border/60",
        )}
      />

      {/* Özellik listesi */}
      <ul className="flex-1 space-y-2">
        {features.map((feature, i) => (
          <li key={i} className="flex items-start gap-2.5">
            <Check
              className={cn(
                "mt-0.5 size-3.5 shrink-0 stroke-[2.5]",
                highlighted ? "text-white/90" : "text-primary",
              )}
            />
            <span
              className={cn(
                "text-xs leading-5",
                highlighted ? "text-white/85" : "text-muted-foreground",
              )}
            >
              {feature}
            </span>
          </li>
        ))}
      </ul>

      {/* CTA */}
      <Link
        href="/uzmanlar"
        className={cn(
          "mt-6 inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-full text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          highlighted
            ? "bg-white text-primary hover:bg-white/90"
            : "bg-primary text-white hover:bg-primary-hover",
        )}
      >
        Paketi Seç
      </Link>
    </article>
  );
}

function PackagesMaintenance() {
  return (
    <>
      {/* Hero */}
      <section className="section-shell relative overflow-hidden border-b border-border/70 bg-[#cce1de]">
        <div className="page-shell">
          <div className="max-w-3xl space-y-4">
            <h1 className="text-balance text-4xl font-semibold tracking-tight text-primary-hover sm:text-5xl">
              Paketler
            </h1>
            <p className="text-base leading-relaxed text-muted-foreground sm:text-lg sm:leading-8">
              Paketlerimizi sizin için yeniliyoruz.
            </p>
          </div>
        </div>
      </section>

      {/* Bakım bildirimi */}
      <section className="bg-[#e6f0ee] py-12">
        <div className="page-shell">
          <div className="mx-auto flex max-w-xl flex-col items-center rounded-2xl border border-border/60 bg-white p-6 text-center shadow-sm sm:p-10">
            <span className="flex size-14 items-center justify-center rounded-full bg-[#e6f0ee] text-primary">
              <Wrench className="size-6" aria-hidden="true" />
            </span>

            <h2 className="mt-5 text-balance text-xl font-bold leading-snug text-primary-hover sm:text-2xl">
              Bu sayfa şu anda bakım çalışmasında
            </h2>

            <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
              Paketlerimizi sizin için güncelliyoruz. Kısa süre içinde
              yenilenmiş haliyle yeniden yayında olacak. Bu sırada
              uzmanlarımızı inceleyebilir ya da sorularınız için bize
              ulaşabilirsiniz.
            </p>

            <div className="mt-6 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                href="/uzmanlar"
                className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:w-auto"
              >
                Uzmanları İncele
              </Link>
              <a
                href={PACKAGES_WHATSAPP_HREF}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-full border border-primary bg-white px-6 text-sm font-semibold text-primary transition-colors hover:bg-[#e6f0ee] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:w-auto"
              >
                WhatsApp&apos;tan Yazın
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default function PackagesPage() {
  if (PACKAGES_MAINTENANCE) {
    return <PackagesMaintenance />;
  }

  return <PackagesList />;
}

async function PackagesList() {
  let packages: ApiPackage[] = [];
  let sssItems: Awaited<ReturnType<typeof getSss>> = [];
  try {
    [packages, sssItems] = await Promise.all([
      getPackages(),
      getSss("PAKETLER"),
    ]);
  } catch {
    packages = [];
    sssItems = [];
  }

  const midIndex = Math.floor(packages.length / 2);

  return (
    <>
      {/* Hero */}
      <section className="section-shell relative overflow-hidden border-b border-border/70 bg-[#cce1de]">
        <div className="page-shell">
          <div className="max-w-3xl space-y-4">
            <h1 className="text-balance text-4xl font-semibold tracking-tight text-primary-hover sm:text-5xl">
              Paketler
            </h1>
            <p className="text-base leading-relaxed text-muted-foreground sm:text-lg sm:leading-8">
              Size uygun paketi seçerek sürece net bir planla başlayabilirsiniz.
            </p>
          </div>
        </div>
      </section>

      {/* Paket kartları */}
      <section className="bg-[#e6f0ee] py-12">
        {packages.length === 0 ? (
          <div className="page-shell">
            <p className="py-12 text-center text-sm text-muted-foreground">
              Paketler yükleniyor…
            </p>
          </div>
        ) : (
          <div className="page-shell">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 xl:items-stretch">
              {packages.map((pkg, i) => (
                <PackageCard
                  key={pkg.id}
                  pkg={pkg}
                  highlighted={i === midIndex}
                />
              ))}
            </div>

            <p className="mt-8 text-center text-xs text-muted-foreground">
              Tüm paketler online seans içerir. Ödeme randevu aşamasında
              gerçekleşir.
            </p>
          </div>
        )}
      </section>

      <SssSection
        items={sssItems}
        title="Paketler Hakkında Sıkça Sorulan Sorular"
      />
    </>
  );
}
