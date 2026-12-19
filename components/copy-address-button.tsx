"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyAddressButton({ address }: { address: string }) {
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState("");

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setMessage("Address copied");
      window.setTimeout(() => setCopied(false), 1800);
      window.setTimeout(() => setMessage(""), 2400);
    } catch {
      setMessage("Clipboard access isn't available in this browser.");
      window.setTimeout(() => setMessage(""), 2400);
    }
  }

  return (
    <div className="detail-copy-wrap">
      <button className="submit-button" onClick={copyAddress}>
        {copied ? <Check size={16} /> : <Copy size={16} />}
        {copied ? "Copied" : "Copy server address"}
      </button>
      {message && <span className="copy-feedback" role="status">{message}</span>}
    </div>
  );
}
