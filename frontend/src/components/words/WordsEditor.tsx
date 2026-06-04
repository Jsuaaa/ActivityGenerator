import { useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { Alphabet } from "@/types/api";
import type { ActivityType, Word } from "@/types/domain";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Icons } from "@/components/Icons";
import { cn } from "@/lib/cn";
import { rid } from "@/constants";
import { validateWord } from "@/lib/validation";
import { ImportDialog } from "./ImportDialog";

interface WordsEditorProps {
  type: ActivityType;
  words: Word[];
  setWords: Dispatch<SetStateAction<Word[]>>;
  alphabet: Alphabet;
}

type WordRow = Word & { error: string | null; ok: boolean };

export function WordsEditor({
  type,
  words,
  setWords,
  alphabet,
}: WordsEditorProps) {
  const [importOpen, setImportOpen] = useState(false);

  const update = (id: string, patch: Partial<Word>) =>
    setWords(words.map((w) => (w.id === id ? { ...w, ...patch } : w)));
  const remove = (id: string) => setWords(words.filter((w) => w.id !== id));
  const add = () => setWords([...words, { id: rid(), value: "", clue: "" }]);

  // Validación inline por fila (solo UX; el backend es la fuente de verdad).
  const rows: WordRow[] = words.map((w) => {
    if (!w.value.trim()) return { ...w, error: null, ok: false };
    const v = validateWord(w.value, alphabet);
    return { ...w, error: v.ok ? null : v.error, ok: v.ok };
  });
  const validCount = rows.filter((r) => r.ok).length;

  let advisory: { msg: string } | null = null;
  if (validCount < 5) {
    advisory = {
      msg: `Necesitas al menos 5 palabras válidas. Tienes ${validCount}.`,
    };
  } else if (validCount > 30) {
    advisory = { msg: `Máximo 30 palabras. Tienes ${validCount}.` };
  }

  const isCrossword = type === "crossword";

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle>Palabras</CardTitle>
            <CardDescription>
              {isCrossword
                ? "Cada palabra necesita una pista. Mínimo 2 letras, máximo 18."
                : "Una palabra por fila. Entre 2 y 18 letras."}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div
          className={cn(
            "grid gap-2 px-1 text-[10px] uppercase tracking-wider text-slate-400 font-medium",
            isCrossword
              ? "grid-cols-[20px_1fr_1.4fr_28px]"
              : "grid-cols-[20px_1fr_28px]",
          )}
        >
          <span>#</span>
          <span>Palabra</span>
          {isCrossword && <span>Pista / Definición</span>}
          <span />
        </div>

        <ul className="space-y-1.5">
          {rows.map((row, idx) => (
            <li key={row.id}>
              <div
                className={cn(
                  "grid gap-2 items-center",
                  isCrossword
                    ? "grid-cols-[20px_1fr_1.4fr_28px]"
                    : "grid-cols-[20px_1fr_28px]",
                )}
              >
                <span className="text-xs text-slate-400 font-mono text-center">
                  {idx + 1}
                </span>
                <Input
                  value={row.value}
                  onChange={(e) => update(row.id, { value: e.target.value })}
                  placeholder={isCrossword ? "EJ. MURCIÉLAGO" : "EJ. ELEFANTE"}
                  invalid={!!row.error}
                  className="uppercase tracking-wide"
                  aria-label={`Palabra ${idx + 1}`}
                />
                {isCrossword && (
                  <Input
                    value={row.clue}
                    onChange={(e) => update(row.id, { clue: e.target.value })}
                    placeholder="Mamífero volador nocturno"
                    aria-label={`Pista ${idx + 1}`}
                  />
                )}
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Eliminar palabra"
                  onClick={() => remove(row.id)}
                  className="text-slate-400 hover:text-red-600"
                >
                  <Icons.X size={14} />
                </Button>
              </div>
              {row.error && (
                <div className="ml-7 mt-1 text-[11px] text-red-600 dark:text-red-400 flex items-center gap-1">
                  <Icons.AlertCircle size={11} />
                  {row.error}
                </div>
              )}
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Button
            variant="outline"
            size="sm"
            onClick={add}
            disabled={words.length >= 30}
          >
            <Icons.Plus size={14} />
            Añadir palabra
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setImportOpen(true)}>
            <Icons.Upload size={14} />
            Importar lista
          </Button>
        </div>

        {advisory && (
          <div
            className={cn(
              "mt-2 flex items-center gap-2 rounded-md border px-3 py-2 text-xs",
              "border-amber-200 bg-amber-50 text-amber-800",
              "dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300",
            )}
          >
            <Icons.Info size={13} />
            {advisory.msg}
          </div>
        )}
      </CardContent>

      <ImportDialog
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImport={(parsed) => {
          const existing = new Set(
            words.map((w) => w.value.trim().toUpperCase()).filter(Boolean),
          );
          const next: Word[] = [...words.filter((w) => w.value.trim())];
          for (const p of parsed) {
            const k = p.value.trim().toUpperCase();
            if (k && !existing.has(k)) {
              next.push({ id: rid(), value: p.value, clue: p.clue || "" });
              existing.add(k);
            }
            if (next.length >= 30) break;
          }
          setWords(next.length ? next : [{ id: rid(), value: "", clue: "" }]);
          setImportOpen(false);
        }}
      />
    </Card>
  );
}
