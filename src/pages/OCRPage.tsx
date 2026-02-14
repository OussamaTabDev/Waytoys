import { useState } from 'react';
import { Switch } from '@/components/ui/switch';
import { ShortcutBadge } from '@/components/shared/ShortcutBadge';
import { ScanText, Languages, Copy, Download } from 'lucide-react';

const languages = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'zh', name: 'Chinese' },
  { code: 'ja', name: 'Japanese' },
];

export function OCRPage() {
  const [enabled, setEnabled] = useState(false);
  const [selectedLang, setSelectedLang] = useState('en');
  const [extractedText, setExtractedText] = useState(
    'Select a region on screen to extract text. The recognized text will appear here for you to copy or export.'
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
          <ScanText className="w-7 h-7 text-primary" />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-foreground">Text Extractor (OCR)</h1>
            <Switch checked={enabled} onCheckedChange={setEnabled} className="data-[state=checked]:bg-primary" />
          </div>
          <p className="text-muted-foreground mt-1">
            Extract text from any region of your screen using optical character recognition
          </p>
        </div>
      </div>

      {/* Shortcut */}
      <div className="tool-card">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-foreground">Activation Shortcut</h3>
            <p className="text-sm text-muted-foreground mt-0.5">Press to select a region</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors">
            <ShortcutBadge keys={['Ctrl', 'Shift', 'T']} hasConflict />
          </button>
        </div>
      </div>

      {/* Language Selection */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Languages className="w-4 h-4 text-muted-foreground" />
          <h2 className="section-title mb-0">Recognition Language</h2>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => setSelectedLang(lang.code)}
              className={`px-4 py-3 rounded-xl border-2 text-sm font-medium transition-all ${
                selectedLang === lang.code
                  ? 'border-primary bg-primary/5 text-primary'
                  : 'border-border text-muted-foreground hover:border-muted-foreground/30'
              }`}
            >
              {lang.name}
            </button>
          ))}
        </div>
      </div>

      {/* Preview Panel */}
      <div className="space-y-4">
        <h2 className="section-title">Text Preview</h2>

        <div className="tool-card">
          <div className="min-h-[150px] p-4 rounded-lg bg-muted/30 border border-border text-sm text-muted-foreground">
            {extractedText}
          </div>

          <div className="flex gap-3 mt-4">
            <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors">
              <Copy className="w-4 h-4" />
              Copy Text
            </button>
            <button className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-border text-foreground font-medium hover:bg-muted transition-colors">
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>
      </div>

      {/* Options */}
      <div className="space-y-4">
        <h2 className="section-title">Behavior</h2>

        <div className="tool-card space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-foreground">Auto Copy to Clipboard</h4>
              <p className="text-sm text-muted-foreground">Copy extracted text automatically</p>
            </div>
            <Switch defaultChecked className="data-[state=checked]:bg-primary" />
          </div>

          <div className="h-px bg-border" />

          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-foreground">Preserve Formatting</h4>
              <p className="text-sm text-muted-foreground">Keep line breaks and spacing</p>
            </div>
            <Switch defaultChecked className="data-[state=checked]:bg-primary" />
          </div>
        </div>
      </div>
    </div>
  );
}
