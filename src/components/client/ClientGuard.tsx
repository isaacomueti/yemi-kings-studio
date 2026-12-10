import { ReactNode, useEffect } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { ProtectionWarning } from "./ProtectionWarning";

interface Props {
  children: ReactNode;
  scopeKey?: string;
  sessionId?: string | null;
}

const logAttempt = async (kind: string, sessionId?: string | null) => {
  try {
    const { data: u } = await supabase.auth.getUser();
    await supabase.from("screenshot_attempts").insert({
      user_id: u.user?.id ?? null,
      session_id: sessionId ?? null,
      kind,
      user_agent: navigator.userAgent,
      url: window.location.href,
    } as any);
  } catch {
    /* best effort */
  }
};

/**
 * Installs site-wide deterrents for protected client views:
 * - Trap Ctrl/Cmd+S, +P, +U, +Shift+S, F12, devtools shortcuts
 * - Disable print
 * - 6-second warning modal before access
 */
export function ClientGuard({ children, scopeKey = "default", sessionId = null }: Props) {
  useEffect(() => {
    document.body.dataset.client = "1";
    return () => {
      delete document.body.dataset.client;
    };
  }, []);

  useEffect(() => {
    const blockedToast = (label: string) => {
      toast.error(`${label} is disabled on this gallery — attempt logged.`);
    };

    const onKey = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      const k = e.key.toLowerCase();
      // Save
      if (mod && k === "s") {
        e.preventDefault();
        logAttempt("ctrl_s", sessionId);
        blockedToast("Saving");
        return;
      }
      // Print
      if (mod && k === "p") {
        e.preventDefault();
        logAttempt("ctrl_p", sessionId);
        blockedToast("Printing");
        return;
      }
      // View source
      if (mod && k === "u") {
        e.preventDefault();
        logAttempt("view_source", sessionId);
        blockedToast("View source");
        return;
      }
      // DevTools
      if (e.key === "F12" || (mod && e.shiftKey && ["i", "j", "c"].includes(k))) {
        e.preventDefault();
        logAttempt("devtools", sessionId);
        blockedToast("Developer tools");
        return;
      }
      // Win+Shift+S / Mac Cmd+Shift+S (snip / save-as)
      if (mod && e.shiftKey && k === "s") {
        e.preventDefault();
        logAttempt("snip", sessionId);
        blockedToast("Screen snip");
        return;
      }
      // PrintScreen
      if (e.key === "PrintScreen") {
        logAttempt("printscreen", sessionId);
        blockedToast("Screenshot");
      }
    };

    const onCopy = (e: ClipboardEvent) => {
      e.preventDefault();
      logAttempt("copy", sessionId);
      blockedToast("Copy");
    };

    const onBeforePrint = () => {
      logAttempt("print_dialog", sessionId);
      blockedToast("Printing");
    };

    window.addEventListener("keydown", onKey, true);
    document.addEventListener("copy", onCopy, true);
    window.addEventListener("beforeprint", onBeforePrint);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      document.removeEventListener("copy", onCopy, true);
      window.removeEventListener("beforeprint", onBeforePrint);
    };
  }, [sessionId]);

  return (
    <>
      <ProtectionWarning
        scopeKey={scopeKey}
        onAck={() => logAttempt("warning_ack", sessionId)}
      />
      {children}
    </>
  );
}