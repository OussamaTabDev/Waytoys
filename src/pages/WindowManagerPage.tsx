import { useState } from 'react';
import { Switch } from '@/components/ui/switch';
import { ShortcutBadge } from '@/components/shared/ShortcutBadge';
import { Layout, Monitor, Plus, Trash2 } from 'lucide-react';

const presetLayouts = [
  { id: 'focus', name: 'Focus', zones: 1, preview: 'grid-cols-1' },
  { id: 'split', name: 'Split', zones: 2, preview: 'grid-cols-2' },
  { id: 'columns', name: 'Columns', zones: 3, preview: 'grid-cols-3' },
  { id: 'priority', name: 'Priority Right', zones: 2, preview: 'grid-cols-[2fr_1fr]' },
  { id: 'grid', name: 'Grid', zones: 4, preview: 'grid-cols-2 grid-rows-2' },
  { id: 'thirds', name: 'Thirds', zones: 3, preview: 'grid-cols-3' },
];

export function WindowManagerPage() {
  const [enabled, setEnabled] = useState(true);
  const [selectedLayout, setSelectedLayout] = useState('split');
  const [activeMonitor, setActiveMonitor] = useState(0);

  const monitors = [
    { id: 0, name: 'Primary', resolution: '2560×1440' },
    { id: 1, name: 'Secondary', resolution: '1920×1080' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
          <Layout className="w-7 h-7 text-primary" />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-foreground">Window Manager</h1>
            <Switch checked={enabled} onCheckedChange={setEnabled} className="data-[state=checked]:bg-primary" />
          </div>
          <p className="text-muted-foreground mt-1">
            Create custom zones to snap windows into organized layouts
          </p>
        </div>
      </div>

      {/* Shortcuts */}
      <div className="tool-card">
        <h3 className="font-semibold text-foreground mb-4">Shortcuts</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
            <span className="text-sm text-muted-foreground">Snap Left</span>
            <ShortcutBadge keys={['Super', '←']} size="sm" />
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
            <span className="text-sm text-muted-foreground">Snap Right</span>
            <ShortcutBadge keys={['Super', '→']} size="sm" />
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
            <span className="text-sm text-muted-foreground">Maximize</span>
            <ShortcutBadge keys={['Super', '↑']} size="sm" />
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
            <span className="text-sm text-muted-foreground">Cycle Zones</span>
            <ShortcutBadge keys={['Super', 'Tab']} size="sm" />
          </div>
        </div>
      </div>

      {/* Monitor Selection */}
      <div className="space-y-4">
        <h2 className="section-title">Monitors</h2>
        <div className="flex gap-3">
          {monitors.map((monitor) => (
            <button
              key={monitor.id}
              onClick={() => setActiveMonitor(monitor.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all ${
                activeMonitor === monitor.id
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-muted-foreground/30'
              }`}
            >
              <Monitor className="w-5 h-5 text-muted-foreground" />
              <div className="text-left">
                <p className="font-medium text-foreground">{monitor.name}</p>
                <p className="text-xs text-muted-foreground">{monitor.resolution}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Layout Editor */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="section-title mb-0">Zone Layouts</h2>
          <button className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-primary hover:bg-primary/10 rounded-lg transition-colors">
            <Plus className="w-4 h-4" />
            Custom Layout
          </button>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {presetLayouts.map((layout) => (
            <button
              key={layout.id}
              onClick={() => setSelectedLayout(layout.id)}
              className={`group relative p-4 rounded-xl border-2 transition-all ${
                selectedLayout === layout.id
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-muted-foreground/30'
              }`}
            >
              {/* Preview */}
              <div className={`grid ${layout.preview} gap-2 h-24`}>
                {Array.from({ length: layout.zones }).map((_, i) => (
                  <div
                    key={i}
                    className={`rounded-lg transition-colors ${
                      selectedLayout === layout.id
                        ? 'bg-primary/20 border border-primary/30'
                        : 'bg-muted-foreground/10 group-hover:bg-muted-foreground/15'
                    }`}
                  />
                ))}
              </div>
              
              <div className="flex items-center justify-between mt-3">
                <p className="text-sm font-medium text-foreground">{layout.name}</p>
                <span className="text-xs text-muted-foreground">{layout.zones} zones</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Options */}
      <div className="space-y-4">
        <h2 className="section-title">Snap Behavior</h2>

        <div className="tool-card space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-foreground">Hold Shift to Snap</h4>
              <p className="text-sm text-muted-foreground">Require modifier key when dragging</p>
            </div>
            <Switch className="data-[state=checked]:bg-primary" />
          </div>

          <div className="h-px bg-border" />

          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-foreground">Show Zone Preview</h4>
              <p className="text-sm text-muted-foreground">Display zones while dragging windows</p>
            </div>
            <Switch defaultChecked className="data-[state=checked]:bg-primary" />
          </div>

          <div className="h-px bg-border" />

          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-foreground">Span Multiple Zones</h4>
              <p className="text-sm text-muted-foreground">Allow windows to cover multiple zones</p>
            </div>
            <Switch defaultChecked className="data-[state=checked]:bg-primary" />
          </div>
        </div>
      </div>
    </div>
  );
}
