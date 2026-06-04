import { useRef } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { ActivityResponse } from "@/types/api";
import type { PdfConfig, Phase, Settings } from "@/types/domain";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Label } from "@/components/ui/Label";
import { Switch } from "@/components/ui/Switch";
import { Icons } from "@/components/Icons";
import { cn } from "@/lib/cn";
import { PreviewSheet } from "./PreviewSheet";
import { EmptyPreview, SkeletonPreview, ErrorPreview } from "./PreviewStates";

interface PreviewPanelProps {
  result: ActivityResponse | null;
  phase: Phase;
  error: string | null;
  pdf: PdfConfig;
  showAnswers: boolean;
  setShowAnswers: Dispatch<SetStateAction<boolean>>;
  dirty: boolean;
  onGenerate: () => void;
  settings: Settings;
}

export function PreviewPanel({
  result,
  phase,
  error,
  pdf,
  showAnswers,
  setShowAnswers,
  dirty,
  onGenerate,
  settings,
}: PreviewPanelProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const placedCount = result?.placements?.length || 0;
  const hasResult = phase === "ready" && placedCount > 0;
  const sheetPdf = { ...pdf, showWordList: settings.showWordList };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-3 pb-3 mb-3 border-b border-[var(--hair)]">
        <div className="flex items-center gap-3 min-w-0">
          <h2 className="font-display text-[17px] font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Vista previa
          </h2>
          {dirty && phase !== "generating" && (
            <Badge variant="warning">Cambios pendientes</Badge>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div
            className={cn(
              "flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 rounded-md border border-slate-200 dark:border-slate-800 px-2.5 h-8 transition-opacity",
              !hasResult && "opacity-50 pointer-events-none",
            )}
          >
            <Label htmlFor="show-ans" className="cursor-pointer">
              Con respuestas
            </Label>
            <Switch
              id="show-ans"
              checked={showAnswers}
              onChange={setShowAnswers}
            />
          </div>
          <Button
            variant={dirty ? "default" : "outline"}
            size="md"
            onClick={onGenerate}
            disabled={phase === "generating"}
          >
            {phase === "generating" ? (
              <>
                <Icons.Loader className="animate-spin" size={14} />
                Generando…
              </>
            ) : (
              <>
                <Icons.Sparkle size={14} />
                {dirty ? "Generar preview" : "Regenerar"}
              </>
            )}
          </Button>
        </div>
      </div>

      <div
        ref={containerRef}
        className="flex-1 overflow-auto thin-scroll rounded-lg bg-[#e9e7e2] dark:bg-slate-950/60 border border-[var(--hair)] p-5 md:p-8"
      >
        {phase === "generating" ? (
          <SkeletonPreview />
        ) : phase === "error" ? (
          <ErrorPreview
            errors={result?.errors || []}
            message={error}
            onFix={onGenerate}
          />
        ) : hasResult ? (
          <div className="space-y-6">
            <PreviewSheet
              result={result}
              pdf={sheetPdf}
              showAnswers={showAnswers}
            />
            {pdf.includeAnswerKey && (
              <>
                <div className="flex items-center gap-3 text-[10px] uppercase tracking-wider text-slate-400">
                  <div className="flex-1 border-t border-dashed border-slate-300 dark:border-slate-700" />
                  Hoja de respuestas
                  <div className="flex-1 border-t border-dashed border-slate-300 dark:border-slate-700" />
                </div>
                <PreviewSheet
                  result={result}
                  pdf={sheetPdf}
                  showAnswers
                  isAnswerKey
                />
              </>
            )}
          </div>
        ) : (
          <EmptyPreview />
        )}

        {(result?.errors?.length ?? 0) > 0 &&
          placedCount > 0 &&
          phase === "ready" &&
          result && (
            <div className="mt-5 max-w-[780px] mx-auto rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30 p-3 text-xs text-amber-900 dark:text-amber-300">
              <div className="flex items-start gap-2">
                <Icons.AlertCircle size={14} className="mt-0.5" />
                <div>
                  <div className="font-medium">
                    No se pudieron colocar {result.errors.length} palabra
                    {result.errors.length > 1 ? "s" : ""}.
                  </div>
                  <ul className="mt-1.5 space-y-0.5">
                    {result.errors.slice(0, 4).map((e, i) => (
                      <li key={i}>
                        ·{" "}
                        <span className="font-mono font-semibold">
                          {e.word}
                        </span>{" "}
                        — {e.reason}
                      </li>
                    ))}
                    {result.errors.length > 4 && (
                      <li>… y {result.errors.length - 4} más</li>
                    )}
                  </ul>
                  <p className="mt-1.5">
                    Sugerencia: aumenta la grilla a{" "}
                    <span className="font-medium">
                      {settings.gridSize + 3}×{settings.gridSize + 3}
                    </span>{" "}
                    o reduce el número de palabras.
                  </p>
                </div>
              </div>
            </div>
          )}
      </div>
    </div>
  );
}
