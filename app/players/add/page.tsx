"use client";

import { useEffect, useState } from "react";
import Papa from "papaparse";
import Header from "@/components/Header";
import TestScoreForm from "@/components/TestScoreForm";
import { useRequireAuth } from "@/lib/useRequireAuth";
import { getReferenceTests, saveIndividualSession, saveBulkSessions, ApiError } from "@/lib/api";
import type { RawTestConfig, BulkUploadRow, BulkUploadResult } from "@/lib/types";

type Mode = "individual" | "bulk";

export default function AddPlayerPage() {
  const ready = useRequireAuth();
  const [mode, setMode] = useState<Mode>("individual");
  const [tests, setTests] = useState<RawTestConfig[]>([]);
  const [loadingTests, setLoadingTests] = useState(true);

  useEffect(() => {
    if (!ready) return;
    getReferenceTests()
      .then((r) => setTests(r.tests))
      .finally(() => setLoadingTests(false));
  }, [ready]);

  if (!ready) return null;

  return (
    <div className="min-h-screen bg-ink">
      <Header />
      <main className="max-w-3xl mx-auto px-6 py-12">
        <h1 className="font-display font-700 text-3xl text-bone mb-1">Add Wrestler</h1>
        <p className="text-bone2 font-body mb-8">Record a new testing session.</p>

        <div className="flex gap-1 mb-8 bg-panel border border-line rounded-lg p-1 w-fit">
          {(["individual", "bulk"] as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-5 py-2 rounded font-display font-600 text-sm uppercase tracking-wide2 transition-colors ${
                mode === m ? "bg-red text-bone" : "text-bone2 hover:text-bone"
              }`}
            >
              {m === "individual" ? "Individual" : "Bulk CSV"}
            </button>
          ))}
        </div>

        {loadingTests ? (
          <p className="text-bone2 font-body">Loading test fields…</p>
        ) : mode === "individual" ? (
          <IndividualForm tests={tests} />
        ) : (
          <BulkUploadForm tests={tests} />
        )}
      </main>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Individual entry
// ---------------------------------------------------------------------------
function IndividualForm({ tests }: { tests: RawTestConfig[] }) {
  const [playerId, setPlayerId] = useState("");
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [heightCm, setHeightCm] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [position, setPosition] = useState("");
  const [values, setValues] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("saving");
    setError(null);
    try {
      const rawScores: Record<string, number> = {};
      for (const t of tests) {
        rawScores[t.slug] = parseFloat(values[t.slug]);
      }
      await saveIndividualSession(
        {
          player_id: playerId,
          name,
          age: age ? parseFloat(age) : null,
          height_cm: heightCm ? parseFloat(heightCm) : null,
          weight_kg: weightKg ? parseFloat(weightKg) : null,
          position: position || null,
        },
        rawScores
      );
      setStatus("saved");
    } catch (err) {
      setStatus("error");
      setError(err instanceof ApiError ? err.message : "Could not save the session.");
    }
  }

  if (status === "saved") {
    return (
      <div className="bg-panel border border-gold rounded-lg p-8 text-center">
        <p className="text-gold font-display font-600 text-lg mb-2">Session saved</p>
        <p className="text-bone2 font-body text-sm mb-5">
          {name || playerId}&apos;s results have been recorded.
        </p>
        <button
          onClick={() => setStatus("idle")}
          className="bg-panel2 hover:bg-line text-bone font-display uppercase tracking-wide2 text-sm px-5 py-2.5 rounded transition-colors"
        >
          Add Another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-panel border border-line rounded-lg p-5 grid sm:grid-cols-2 gap-4">
        <Field label="Player ID" value={playerId} onChange={setPlayerId} required />
        <Field label="Name" value={name} onChange={setName} required />
        <Field label="Age" value={age} onChange={setAge} type="number" />
        <Field label="Height (cm)" value={heightCm} onChange={setHeightCm} type="number" />
        <Field label="Weight (kg)" value={weightKg} onChange={setWeightKg} type="number" />
        <Field label="Position" value={position} onChange={setPosition} />
      </div>

      <TestScoreForm
        tests={tests}
        values={values}
        onChange={(slug, v) => setValues((prev) => ({ ...prev, [slug]: v }))}
      />

      {error && <p role="alert" className="text-red text-sm font-body">{error}</p>}

      <button
        type="submit"
        disabled={status === "saving"}
        className="w-full bg-red hover:bg-red/90 disabled:opacity-50 text-bone font-display font-600 uppercase tracking-wide2 text-sm py-3.5 rounded transition-colors"
      >
        {status === "saving" ? "Saving…" : "Save Session"}
      </button>
    </form>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="block text-xs uppercase tracking-wide2 text-bone2 font-display mb-1.5">
        {label}
      </label>
      <input
        type={type}
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-ink border border-line rounded px-3 py-2 text-bone font-body text-sm focus-visible:border-gold outline-none"
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Bulk CSV upload
// ---------------------------------------------------------------------------
function BulkUploadForm({ tests }: { tests: RawTestConfig[] }) {
  const [rows, setRows] = useState<BulkUploadRow[] | null>(null);
  const [parseErrors, setParseErrors] = useState<string[]>([]);
  const [result, setResult] = useState<BulkUploadResult | null>(null);
  const [uploading, setUploading] = useState(false);

  function handleFile(file: File) {
    setResult(null);
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (parsed) => {
        const errs: string[] = [];
        const parsedRows: BulkUploadRow[] = [];
        parsed.data.forEach((r, i) => {
          if (!r.player_id || !r.name) {
            errs.push(`Row ${i + 2}: missing player_id or name`);
            return;
          }
          const rawScores: Record<string, number> = {};
          let rowOk = true;
          for (const t of tests) {
            const v = parseFloat(r[t.slug]);
            if (Number.isNaN(v)) {
              errs.push(`Row ${i + 2} (${r.player_id}): missing/invalid value for "${t.slug}"`);
              rowOk = false;
              continue;
            }
            rawScores[t.slug] = v;
          }
          if (rowOk) {
            parsedRows.push({
              player_id: r.player_id,
              name: r.name,
              age: r.age ? parseFloat(r.age) : null,
              height_cm: r.height_cm ? parseFloat(r.height_cm) : null,
              weight_kg: r.weight_kg ? parseFloat(r.weight_kg) : null,
              position: r.position || null,
              raw_scores: rawScores,
            });
          }
        });
        setRows(parsedRows);
        setParseErrors(errs);
      },
    });
  }

  async function handleUpload() {
    if (!rows || rows.length === 0) return;
    setUploading(true);
    try {
      const res = await saveBulkSessions(rows);
      setResult(res);
    } catch (err) {
      setParseErrors([err instanceof ApiError ? err.message : "Upload failed."]);
    } finally {
      setUploading(false);
    }
  }

  const headerExample = ["player_id", "name", "age", "height_cm", "weight_kg", "position", ...tests.map((t) => t.slug)].join(",");

  return (
    <div className="space-y-6">
      <div className="bg-panel border border-line rounded-lg p-5">
        <p className="text-bone font-body text-sm mb-3">
          Upload a CSV with columns: <code className="text-gold font-mono text-xs">player_id, name, age, height_cm, weight_kg, position</code>,
          plus one column per test (using the slugs from{" "}
          <code className="text-gold font-mono text-xs">/api/score/reference-tests</code>).
        </p>
        <details className="mb-4">
          <summary className="text-bone2 text-xs font-mono cursor-pointer">Show expected header row</summary>
          <p className="text-bone2 font-mono text-xs mt-2 break-all">{headerExample}</p>
        </details>
        <input
          type="file"
          accept=".csv"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          className="text-bone font-body text-sm file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-panel2 file:text-bone file:font-display file:uppercase file:tracking-wide2 file:text-xs hover:file:bg-line file:cursor-pointer"
        />
      </div>

      {rows !== null && (
        <div className="bg-panel border border-line rounded-lg p-5">
          <p className="text-bone font-body text-sm mb-2">
            <span className="text-gold font-mono">{rows.length}</span> row(s) ready to upload.
            {parseErrors.length > 0 && (
              <span className="text-red"> {parseErrors.length} row(s) rejected during parsing.</span>
            )}
          </p>
          {parseErrors.length > 0 && (
            <ul className="text-red text-xs font-mono space-y-0.5 mb-4 max-h-32 overflow-y-auto">
              {parseErrors.map((e, i) => (
                <li key={i}>{e}</li>
              ))}
            </ul>
          )}
          <button
            onClick={handleUpload}
            disabled={uploading || rows.length === 0}
            className="bg-red hover:bg-red/90 disabled:opacity-50 text-bone font-display font-600 uppercase tracking-wide2 text-sm px-5 py-2.5 rounded transition-colors"
          >
            {uploading ? "Uploading…" : `Upload ${rows.length} Session(s)`}
          </button>
        </div>
      )}

      {result && (
        <div className="bg-panel border border-line rounded-lg p-5">
          <p className="font-body text-sm mb-2">
            <span className="text-gold">{result.accepted} saved</span>
            {result.rejected > 0 && <span className="text-red">, {result.rejected} rejected</span>}
          </p>
          {result.rejected_details.length > 0 && (
            <ul className="text-red text-xs font-mono space-y-1">
              {result.rejected_details.map((d, i) => (
                <li key={i}>
                  Row {d.row_index} ({d.player_id}): {d.errors.join("; ")}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
