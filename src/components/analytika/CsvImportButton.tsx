"use client";

import { useState, useRef } from "react";

export default function CsvImportButton() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string>("");
  const [type, setType] = useState<"ISSUED" | "RECEIVED">("ISSUED");
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleImport() {
    const file = fileRef.current?.files?.[0];
    if (!file) return;

    setLoading(true);
    setResult("");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("type", type);

    try {
      const res = await fetch("/api/abra/import", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        setResult(`Nové: ${data.imported}, aktualizováno: ${data.updated}, přeskočeno: ${data.skipped}${data.errors.length > 0 ? `, chyby: ${data.errors.length}` : ""}`);
      } else {
        setResult(data.error ?? "Chyba importu");
      }
    } catch {
      setResult("Chyba importu");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-secondary">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
        </svg>
        Import CSV
      </button>

      {open && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Import faktur z CSV</h3>

            <div className="space-y-4">
              <div>
                <label className="label">Typ faktur</label>
                <div className="flex gap-2">
                  {(["ISSUED", "RECEIVED"] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setType(t)}
                      className={`flex-1 py-2 text-sm font-medium rounded-lg border transition-colors ${
                        type === t
                          ? "bg-brand-600 text-white border-brand-600"
                          : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      {t === "ISSUED" ? "Vydané faktury" : "Přijaté faktury"}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="label">CSV soubor (export z ABRA GEN)</label>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".csv,.txt"
                  className="input"
                />
              </div>

              <div className="text-xs text-gray-500 bg-blue-50 rounded-lg p-3">
                <strong>Postup exportu z ABRA GEN:</strong><br />
                Faktury → Vybrat záznamy → Export → CSV (UTF-8 s BOM)
              </div>

              {result && (
                <div className="text-sm bg-green-50 text-green-700 rounded-lg p-3">{result}</div>
              )}
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => setOpen(false)} className="btn-secondary flex-1">Zrušit</button>
              <button onClick={handleImport} disabled={loading} className="btn-primary flex-1 justify-center">
                {loading ? "Importuji…" : "Importovat"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
