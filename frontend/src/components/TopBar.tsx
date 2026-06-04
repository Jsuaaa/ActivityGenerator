import type { Dispatch, SetStateAction } from "react";
import { Button } from "@/components/ui/Button";
import { Icons } from "@/components/Icons";

interface TopBarProps {
  dark: boolean;
  setDark: Dispatch<SetStateAction<boolean>>;
  onDownload: () => void;
  downloading: boolean;
  canDownload: boolean;
}

export function TopBar({
  dark,
  setDark,
  onDownload,
  downloading,
  canDownload,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--hair)] bg-[#faf9f7]/85 backdrop-blur-md dark:bg-slate-950/85 dark:border-slate-800 no-print">
      <div className="max-w-[1400px] mx-auto px-4 md:px-6 h-16 flex items-center gap-4">
        <div className="flex items-center gap-3 shrink-0">
          <div className="leading-none">
            <div className="font-display text-[19px] font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              Activity Generator
            </div>
            <div className="eyebrow mt-1">Crucigramas · Sopas de letras</div>
          </div>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setDark(!dark)}
            aria-label="Alternar modo oscuro"
          >
            {dark ? <Icons.Sun size={16} /> : <Icons.Moon size={16} />}
          </Button>
          <Button
            onClick={onDownload}
            disabled={!canDownload || downloading}
            size="md"
          >
            {downloading ? (
              <>
                <Icons.Loader className="animate-spin" size={14} />
                Generando PDF…
              </>
            ) : (
              <>
                <Icons.Download size={14} />
                Descargar PDF
              </>
            )}
          </Button>
        </div>
      </div>
    </header>
  );
}
