import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

export type AssistantMode = "OFF" | "SHADOW" | "LIVE";

export interface AssistantSettings {
  mode: AssistantMode;
  envEnabled: boolean;
  effectiveMode: AssistantMode;
  noticeText: string | null;
  shadowUsage?: ShadowUsage;
}

export interface ShadowUsage {
  used: number;
  limit: number;
  perConversationLimit: number;
}

export interface AssistantSettingsPatch {
  mode?: AssistantMode;
  noticeText?: string | null;
}

// null: ayar okunamadı.
const listeners = new Set<(s: AssistantSettings | null) => void>();

function publish(s: AssistantSettings | null): void {
  listeners.forEach((l) => l(s));
}

export async function getAssistantSettings(): Promise<AssistantSettings> {
  try {
    const s = await apiFetch<AssistantSettings>("/admin/assistant/settings");
    publish(s);
    return s;
  } catch (err) {
    publish(null);
    throw err;
  }
}

const MODE_CHECK_TIMEOUT_MS = 5000;

// Elle gönderimden hemen önce güncel mod; hata ya da gecikmede null.
export function readAssistantMode(): Promise<AssistantMode | null> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), MODE_CHECK_TIMEOUT_MS);
    getAssistantSettings()
      .then((s) => resolve(s.effectiveMode))
      .catch(() => resolve(null))
      .finally(() => clearTimeout(timer));
  });
}

export async function updateAssistantSettings(
  patch: AssistantSettingsPatch,
): Promise<AssistantSettings> {
  const s = await apiFetch<AssistantSettings>("/admin/assistant/settings", {
    method: "PATCH",
    body: patch,
  });
  publish(s);
  return s;
}

// Ayarlar değişince (veya pencere odaklanınca) güncel ayarı veren hook.
export function useAssistantSettings(): {
  settings: AssistantSettings | null;
  error: boolean;
  reload: () => void;
} {
  const [settings, setSettings] = useState<AssistantSettings | null>(null);
  const [error, setError] = useState(false);

  const reload = useCallback(() => {
    // Sonuç (hata dahil) dinleyiciye gider.
    getAssistantSettings().catch(() => {});
  }, []);

  useEffect(() => {
    const listener = (s: AssistantSettings | null) => {
      if (s) setSettings(s);
      setError(s === null);
    };
    listeners.add(listener);
    reload();
    window.addEventListener("focus", reload);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("focus", reload);
    };
  }, [reload]);

  return { settings, error, reload };
}
