"use client";

import { useState } from "react";
import { formatRelativeTime } from "@/lib/utils";

interface Props {
  lastSyncAt: Date | null;
}

export default function SyncButton({ lastSyncAt }: Props) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSync() {
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch("/api/abra/sync", { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        setMessage(`Synchronizováno: ${data.issued + data.received} faktur`);
      } else {
        setMessage(data.error ?? "Chyba synchronizace");
      }
    } catch {
      setMessage("Chyba připojení k ABRA API");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      {message && (
        <span className="text-xs text-gray-500 max-w-[200px] truncate">{message}</span>
      )}
      {lastSyncAt && !message && (
        <span className="text-xs text-gray-400 hidden md:block">
          Sync: {formatRelativeTime(lastSyncAt)}
        </span>
      )}
      <button
        onClick={handleSync}
        disabled={loading}
        className="btn-primary"
      >
        <svg
          className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        {loading ? "Synchronizuji…" : "Synchronizovat ABRA"}
      </button>
    </div>
  );
}
