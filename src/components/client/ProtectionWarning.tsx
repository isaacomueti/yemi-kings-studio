import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ShieldAlert } from "lucide-react";

const ACK_KEY = "yk-protect-ack";

interface Props {
  onAck?: () => void;
  scopeKey?: string;
}

/**
 * Full-screen 6-second warning shown before client photo views.
 * Cannot be dismissed early. Stored per-session in sessionStorage.
 */
export function ProtectionWarning({ onAck, scopeKey = "default" }: Props) {
  const storageKey = `${ACK_KEY}:${scopeKey}`;
  const [open, setOpen] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(6);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const already = sessionStorage.getItem(storageKey);
    if (already) {
      onAck?.();
      return;
    }
    setOpen(true);
    const start = Date.now();
    const tick = setInterval(() => {
      const remaining = Math.max(0, 6 - Math.floor((Date.now() - start) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0) clearInterval(tick);
    }, 250);
    return () => clearInterval(tick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  const acknowledge = () => {
    sessionStorage.setItem(storageKey, "1");
    setOpen(false);
    onAck?.();
  };

  if (!open) return null;

  const ready = secondsLeft === 0;
  const progress = ((6 - secondsLeft) / 6) * 100;

  return (
    <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center text-white space-y-6">
        <div className="mx-auto h-16 w-16 rounded-full border-2 border-yellow-400/60 flex items-center justify-center">
          <ShieldAlert className="h-8 w-8 text-yellow-400" />
        </div>
        <h2 className="font-display text-2xl uppercase tracking-[0.3em]">View-only access</h2>
        <p className="text-sm leading-relaxed text-white/80">
          These photos are protected. Any attempt to <strong>save, screenshot, screen-record, print,
          or copy</strong> will be logged and your account may be <strong>flagged or suspended</strong>.
          By continuing, you agree to view-only access until payment is completed.
        </p>
        <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-yellow-400 transition-all duration-300 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
        <Button
          onClick={acknowledge}
          disabled={!ready}
          className="w-full bg-yellow-400 text-black hover:bg-yellow-300 disabled:opacity-40"
        >
          {ready ? "I understand — continue" : `Please wait… ${secondsLeft}s`}
        </Button>
      </div>
    </div>
  );
}