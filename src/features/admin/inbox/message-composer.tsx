"use client";

import { useImperativeHandle, useRef, useState, type Ref } from "react";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  readAssistantMode,
  type AssistantMode,
} from "@/services/inbox/assistant-settings.service";
import type { Channel } from "@/services/inbox/types";
import { MESSAGE_MAX_LENGTH } from "./constants";

export interface MessageComposerHandle {
  insertText: (text: string) => void;
}

interface MessageComposerProps {
  ref?: Ref<MessageComposerHandle>;
  botActive: boolean;
  channel: Channel;
  onSend: (content: string) => Promise<void>;
}

export function MessageComposer({ ref, botActive, channel, onSend }: MessageComposerProps) {
  const maxLength = MESSAGE_MAX_LENGTH[channel];
  const [value, setValue] = useState("");
  const [sending, setSending] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  // Onay penceresi açılırken okunan mod; null: okunamadı.
  const [confirmMode, setConfirmMode] = useState<AssistantMode | null>(null);
  const [checking, setChecking] = useState(false);
  const checkingRef = useRef(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useImperativeHandle(
    ref,
    () => ({
      insertText: (text) => {
        setValue(text.slice(0, maxLength));
        requestAnimationFrame(() => textareaRef.current?.focus());
      },
    }),
    [maxLength],
  );

  const trimmed = value.trim();
  const canSend = trimmed.length > 0 && trimmed.length <= maxLength && !sending && !checking;

  async function doSend() {
    if (!canSend) return;
    setSending(true);
    try {
      await onSend(trimmed);
      setValue("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Mesaj gönderilemedi");
    } finally {
      setSending(false);
    }
  }

  async function requestSend() {
    if (!canSend || checkingRef.current) return;
    checkingRef.current = true;
    setChecking(true);
    const mode = await readAssistantMode();
    checkingRef.current = false;
    setChecking(false);
    if (botActive || mode === null || mode === "SHADOW") {
      setConfirmMode(mode);
      setConfirmOpen(true);
      return;
    }
    await doSend();
  }

  const confirmText =
    confirmMode === null
      ? {
          title: "Asistan modu okunamadı",
          description: botActive
            ? "Gölge mod açık olabilir; açıksa Blade de cevap veriyor. Bu mesaj danışana gerçekten gider ve Elif bu konuşmada devre dışı kalır."
            : "Gölge mod açık olabilir; açıksa Blade de cevap veriyor. Bu mesaj danışana gerçekten gider.",
        }
      : confirmMode === "SHADOW"
        ? {
            title: "Mesaj danışana gidecek",
            description: botActive
              ? "Gölge mod açık. Blade de cevap veriyor; bu mesaj danışana gerçekten gider ve Elif bu konuşmada devre dışı kalır."
              : "Gölge mod açık. Blade de cevap veriyor; bu mesaj danışana gerçekten gider.",
          }
        : {
            title: "Konuşmayı devralıyorsunuz",
            description:
              "Bu konuşmayı devralacaksınız; Elif bu konuşmada susacak. Elif'e konuşmayı daha sonra geri verebilirsiniz.",
          };

  return (
    <div className="border-t border-border bg-card p-3">
      <div className="flex items-end gap-2">
        <Textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          readOnly={checking}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              void requestSend();
            }
          }}
          rows={1}
          maxLength={maxLength}
          placeholder="Mesajınızı yazın (Enter gönderir, Shift+Enter yeni satır)"
          aria-label="Mesaj"
          className="max-h-40 min-h-11 flex-1 resize-none rounded-xl px-3 py-2.5"
        />
        <Button
          type="button"
          size="icon"
          onClick={() => void requestSend()}
          disabled={!canSend}
          aria-label="Gönder"
          className="shrink-0"
        >
          {sending || checking ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
        </Button>
      </div>

      {value.length > maxLength * 0.8 ? (
        <p
          className={
            value.length >= maxLength
              ? "mt-1 text-right text-[11px] font-medium text-destructive"
              : "mt-1 text-right text-[11px] text-muted-foreground"
          }
        >
          {value.length} / {maxLength}
        </p>
      ) : null}

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{confirmText.title}</AlertDialogTitle>
            <AlertDialogDescription>{confirmText.description}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Vazgeç</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setConfirmOpen(false);
                void doSend();
              }}
            >
              {botActive ? "Devral ve gönder" : "Gönder"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
