import { Baby, Briefcase, CloudRain, Heart, Home, Sprout, type LucideIcon } from "lucide-react";

export type ForumTopic = "AILE" | "ILISKI" | "KAYGI" | "COCUK" | "KENDIM" | "IS_OKUL";

// Renkler globals.css içinde [data-topic] ile tanımlı.
export const FORUM_TOPICS: { value: ForumTopic; label: string; Icon: LucideIcon }[] = [
  { value: "AILE", label: "Aile", Icon: Home },
  { value: "ILISKI", label: "İlişkiler", Icon: Heart },
  { value: "KAYGI", label: "Kaygı ve korku", Icon: CloudRain },
  { value: "COCUK", label: "Çocuk ve ergen", Icon: Baby },
  { value: "KENDIM", label: "Kendim", Icon: Sprout },
  { value: "IS_OKUL", label: "İş ve okul", Icon: Briefcase },
];

export const FORUM_STARTERS: { topic: ForumTopic; title: string }[] = [
  { topic: "KAYGI", title: "Sınav yaklaşınca neden uyuyamıyorum?" },
  { topic: "ILISKI", title: "Aynı konuda tartışıp duruyoruz, ne yapabiliriz?" },
  { topic: "COCUK", title: "Çocuğum okula gitmek istemiyor" },
  { topic: "KENDIM", title: "Hayır demekte neden zorlanıyorum?" },
  { topic: "IS_OKUL", title: "İşten sonra kafamı toparlayamıyorum" },
  { topic: "AILE", title: "Ailemle sınır koymayı nasıl konuşurum?" },
];

export function isForumTopic(value: string | null): value is ForumTopic {
  return FORUM_TOPICS.some((t) => t.value === value);
}

// Konusu henüz seçilmemiş eski sorular "Genel" görünür.
export function topicLabel(topic: ForumTopic | null | undefined): string {
  return FORUM_TOPICS.find((t) => t.value === topic)?.label ?? "Genel";
}

export function askHref(prefill?: { topic?: ForumTopic; title?: string }): string {
  const params = new URLSearchParams();
  if (prefill?.topic) params.set("konu", prefill.topic);
  if (prefill?.title) params.set("baslik", prefill.title);
  const qs = params.toString();
  return `/forum/yeni-konu${qs ? `?${qs}` : ""}`;
}
