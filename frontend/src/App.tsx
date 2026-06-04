import "./index.css";
import { useCallback, useEffect, useState } from "react";
import { useActivityGenerator } from "@/hooks/useActivityGenerator";
import { useToast } from "@/hooks/useToast";
import { TopBar } from "@/components/TopBar";
import { ConfigPanel } from "@/components/ConfigPanel";
import { ChatPanel } from "@/components/chat/ChatPanel";
import { PreviewPanel } from "@/components/preview/PreviewPanel";
import { PreviewSheet } from "@/components/preview/PreviewSheet";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs";

type LeftMode = "form" | "chat";

function App() {
  const gen = useActivityGenerator();
  const toast = useToast();
  const [dark, setDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem("ag.dark") === "1";
    } catch {
      return false;
    }
  });
  const [downloading, setDownloading] = useState(false);
  const [leftMode, setLeftMode] = useState<LeftMode>("form");

  // Modo oscuro.
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem("ag.dark", dark ? "1" : "0");
    } catch {
      // localStorage no disponible: se ignora.
    }
  }, [dark]);

  const canDownload =
    gen.phase === "ready" &&
    (gen.result?.placements?.length || 0) > 0 &&
    !gen.dirty;

  const onLogoTooLarge = useCallback(() => {
    toast.push({
      title: "Logo demasiado grande",
      description: "El logo debe pesar menos de 1 MB.",
      variant: "error",
    });
  }, [toast]);

  const onDownload = useCallback(() => {
    if (gen.dirty) {
      toast.push({
        title: "Hay cambios sin generar",
        description: "Pulsa “Regenerar” antes de descargar.",
        variant: "error",
      });
      return;
    }
    setDownloading(true);
    setTimeout(() => {
      window.print();
      setDownloading(false);
      toast.push({
        title: "PDF listo",
        description: "Usa “Guardar como PDF” en el diálogo de impresión.",
        variant: "success",
      });
    }, 500);
  }, [gen.dirty, toast]);

  // Atajo: Cmd/Ctrl+Enter regenera.
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        void gen.generate();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [gen]);

  const sheetPdf = { ...gen.pdf, showWordList: gen.settings.showWordList };

  return (
    <div className="min-h-screen flex flex-col">
      <TopBar
        dark={dark}
        setDark={setDark}
        onDownload={onDownload}
        downloading={downloading}
        canDownload={canDownload}
      />

      <main className="flex-1 max-w-[1400px] mx-auto w-full px-4 md:px-6 py-5 md:py-7 no-print">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)] gap-5 lg:gap-7">
          <aside>
            <Tabs
              value={leftMode}
              onValueChange={(v) => setLeftMode(v as LeftMode)}
              className="mb-4"
            >
              <TabsList className="w-full">
                <TabsTrigger value="form" className="flex-1">
                  Formulario
                </TabsTrigger>
                <TabsTrigger value="chat" className="flex-1">
                  Asistente
                </TabsTrigger>
              </TabsList>
            </Tabs>

            {leftMode === "form" ? (
              <ConfigPanel
                type={gen.type}
                setType={gen.setType}
                words={gen.words}
                setWords={gen.setWords}
                settings={gen.settings}
                setSettings={gen.setSettings}
                pdf={gen.pdf}
                setPdf={gen.setPdf}
                onLogoTooLarge={onLogoTooLarge}
              />
            ) : (
              <ChatPanel onActivity={gen.applyExternalResult} />
            )}
          </aside>

          <section className="lg:sticky lg:top-[72px] lg:self-start lg:h-[calc(100vh-88px)]">
            <PreviewPanel
              result={gen.result}
              phase={gen.phase}
              error={gen.error}
              pdf={gen.pdf}
              settings={gen.settings}
              showAnswers={gen.showAnswers}
              setShowAnswers={gen.setShowAnswers}
              dirty={gen.dirty}
              onGenerate={() => void gen.generate()}
            />
          </section>
        </div>
      </main>

      {/* Salida solo-impresión */}
      <div className="hidden print:block printable">
        {gen.result && (gen.result.placements?.length || 0) > 0 && (
          <>
            <PreviewSheet
              result={gen.result}
              pdf={sheetPdf}
              showAnswers={false}
            />
            {gen.pdf.includeAnswerKey && (
              <div className="page-break">
                <PreviewSheet
                  result={gen.result}
                  pdf={sheetPdf}
                  showAnswers
                  isAnswerKey
                />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default App;
