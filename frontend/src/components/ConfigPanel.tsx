import type { Dispatch, SetStateAction } from 'react'
import type { ActivityType, PdfConfig, Settings, Word } from '@/types/domain'
import { Card, CardContent } from '@/components/ui/Card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/Tabs'
import { Icons } from '@/components/Icons'
import { WordsEditor } from './words/WordsEditor'
import { AdvancedSettings } from './settings/AdvancedSettings'
import { PdfCustomization } from './settings/PdfCustomization'

interface ConfigPanelProps {
  type: ActivityType
  setType: Dispatch<SetStateAction<ActivityType>>
  words: Word[]
  setWords: Dispatch<SetStateAction<Word[]>>
  settings: Settings
  setSettings: Dispatch<SetStateAction<Settings>>
  pdf: PdfConfig
  setPdf: Dispatch<SetStateAction<PdfConfig>>
  onLogoTooLarge?: () => void
}

export function ConfigPanel({
  type,
  setType,
  words,
  setWords,
  settings,
  setSettings,
  pdf,
  setPdf,
  onLogoTooLarge,
}: ConfigPanelProps) {
  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-2">
          <Tabs value={type} onValueChange={(v) => setType(v as ActivityType)}>
            <TabsList className="w-full">
              <TabsTrigger value="wordsearch" className="flex-1">
                <Icons.Grid size={14} />
                Sopa de letras
              </TabsTrigger>
              <TabsTrigger value="crossword" className="flex-1">
                <Icons.Type size={14} />
                Crucigrama
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </CardContent>
      </Card>

      <WordsEditor type={type} words={words} setWords={setWords} alphabet={settings.alphabet} />
      <AdvancedSettings type={type} settings={settings} setSettings={setSettings} />
      <PdfCustomization pdf={pdf} setPdf={setPdf} onLogoTooLarge={onLogoTooLarge} />
    </div>
  )
}
