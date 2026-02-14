import { useState, useCallback } from 'react';
import { Switch } from '@/components/ui/switch';
import { ShortcutBadge } from '@/components/shared/ShortcutBadge';
import { Rocket, Search, History, ArrowUpDown, Grid3X3 } from 'lucide-react';
import { useAppStore } from '@/stores/appStore';
import { useShortcutEditor } from '@/hooks/useShortcutEditor';

export function LauncherPage() {
  const { tools, toggleTool, updateToolShortcut } = useAppStore();
  const tool = tools.find(t => t.id === 'launcher');
  
  const [historyLength, setHistoryLength] = useState(10);
  const [position, setPosition] = useState<'center' | 'top'>('center');
  const [isEditingShortcut, setIsEditingShortcut] = useState(false);

  const currentKeys = tool?.shortcut.split(' + ') || ['Ctrl', 'Space'];

  const handleSaveShortcut = useCallback((keys: string[]) => {
    updateToolShortcut('launcher', keys);
    setIsEditingShortcut(false);
  }, [updateToolShortcut]);

  const handleCancelEdit = useCallback(() => {
    setIsEditingShortcut(false);
  }, []);

  const { pressedKeys } = useShortcutEditor({
    isEditing: isEditingShortcut,
    onSave: handleSaveShortcut,
    onCancel: handleCancelEdit,
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
          <Rocket className="w-7 h-7 text-primary" />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-foreground">App Launcher</h1>
            <Switch 
              checked={tool?.enabled ?? true} 
              onCheckedChange={() => toggleTool('launcher')} 
              className="data-[state=checked]:bg-primary" 
            />
          </div>
          <p className="text-muted-foreground mt-1">
            Quickly launch apps, search files, and run commands with a keyboard shortcut
          </p>
        </div>
      </div>

      {/* Shortcut */}
      <div className="tool-card">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-foreground">Activation Shortcut</h3>
            <p className="text-sm text-muted-foreground mt-0.5">Press to open the launcher</p>
          </div>
          <button 
            onClick={() => setIsEditingShortcut(!isEditingShortcut)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              isEditingShortcut 
                ? 'bg-primary/10 ring-2 ring-primary' 
                : 'bg-muted hover:bg-muted/80'
            }`}
          >
            {isEditingShortcut ? (
              pressedKeys.length > 0 ? (
                <ShortcutBadge keys={pressedKeys} />
              ) : (
                <span className="text-sm text-primary font-medium">Press keys...</span>
              )
            ) : (
              <ShortcutBadge keys={currentKeys} />
            )}
          </button>
        </div>
      </div>

      {/* Settings */}
      <div className="space-y-4">
        <h2 className="section-title">Behavior</h2>

        <div className="tool-card space-y-6">
          {/* Search */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Search className="w-5 h-5 text-muted-foreground" />
              <div>
                <h4 className="font-medium text-foreground">Fuzzy Search</h4>
                <p className="text-sm text-muted-foreground">Match results even with typos</p>
              </div>
            </div>
            <Switch defaultChecked className="data-[state=checked]:bg-primary" />
          </div>

          <div className="h-px bg-border" />

          {/* History */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <History className="w-5 h-5 text-muted-foreground" />
              <div>
                <h4 className="font-medium text-foreground">History Length</h4>
                <p className="text-sm text-muted-foreground">Number of recent items to show</p>
              </div>
            </div>
            <select 
              value={historyLength}
              onChange={(e) => setHistoryLength(Number(e.target.value))}
              className="px-3 py-2 rounded-lg bg-muted border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              <option value={5}>5 items</option>
              <option value={10}>10 items</option>
              <option value={20}>20 items</option>
              <option value={50}>50 items</option>
            </select>
          </div>

          <div className="h-px bg-border" />

          {/* Order */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ArrowUpDown className="w-5 h-5 text-muted-foreground" />
              <div>
                <h4 className="font-medium text-foreground">Result Ordering</h4>
                <p className="text-sm text-muted-foreground">How to sort search results</p>
              </div>
            </div>
            <select className="px-3 py-2 rounded-lg bg-muted border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50">
              <option>Most Used</option>
              <option>Alphabetical</option>
              <option>Recent First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Position */}
      <div className="space-y-4">
        <h2 className="section-title">Appearance</h2>

        <div className="tool-card">
          <div className="flex items-center gap-3 mb-4">
            <Grid3X3 className="w-5 h-5 text-muted-foreground" />
            <div>
              <h4 className="font-medium text-foreground">Window Position</h4>
              <p className="text-sm text-muted-foreground">Where the launcher appears on screen</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {(['center', 'top'] as const).map((pos) => (
              <button
                key={pos}
                onClick={() => setPosition(pos)}
                className={`p-4 rounded-xl border-2 transition-all ${
                  position === pos
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-muted-foreground/30'
                }`}
              >
                <div className={`w-full h-20 rounded-lg bg-muted/50 relative ${
                  pos === 'center' ? 'flex items-center justify-center' : 'pt-2 flex justify-center'
                }`}>
                  <div className="w-1/2 h-6 rounded bg-muted-foreground/20" />
                </div>
                <p className="text-sm font-medium text-foreground mt-3 capitalize">{pos}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}