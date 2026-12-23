"use client";

import { useState } from "react";
import { Check, Copy, Eye, EyeOff } from "lucide-react";

export function CredentialSecretValue({ secret = "" }) {
  const [visible, setVisible] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");

  const value = visible ? secret : "*".repeat(24);

  async function copySecret() {
    setCopyError("");
    setCopied(false);
    if (!secret) return;

    try {
      await navigator.clipboard.writeText(secret);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      setCopyError("Clipboard access was denied. Copy the secret manually.");
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-[8px] border border-[var(--border-default)] bg-[var(--background-page)] px-3 py-2.5">
      <span className="min-w-0 flex-1 truncate font-mono-ui text-[12px] text-[var(--text-primary)]">
        {value}
      </span>
      <button
        type="button"
        aria-label={visible ? "Hide client secret" : "Show client secret"}
        className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] text-[var(--text-tertiary)] transition-colors hover:bg-white hover:text-[var(--text-secondary)]"
        onClick={() => setVisible((state) => !state)}
      >
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
      <button
        type="button"
        aria-label={copied ? "Copied client secret" : "Copy client secret"}
        disabled={!secret}
        className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] text-[var(--text-tertiary)] transition-colors hover:bg-white hover:text-[var(--text-secondary)]"
        onClick={copySecret}
      >
        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      </button>
      {copyError ? (
        <span
          aria-live="polite"
          className="w-full text-right text-[11px] text-[var(--danger)]"
        >
          {copyError}
        </span>
      ) : null}
    </div>
  );
}
