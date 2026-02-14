import { useState } from 'react';
import { Switch } from '@/components/ui/switch';
import { ShortcutBadge } from '@/components/shared/ShortcutBadge';
import { Pin, AppWindow, X } from 'lucide-react';

const mockWindows = [
  { id: 1, title: 'Visual Studio Code', pinned: true },
  { id: 2, title: 'Firefox', pinned: false },
  { id: 3, title: 'Terminal', pinned: true },
  { id: 4, title: 'Slack', pinned: false },
  { id: 5, title: 'Spotify', pinned: false },
];

export function AlwaysOnTopPage() {
  const [enabled, setEnabled] = useState(true);
  const [windows, setWindows] = useState(mockWindows);

  const togglePin = (id: number) => {
    setWindows(windows.map(w => 
      w.id === id ? { ...w, pinned: !w.pinned } : w
    ));
  };

  const pinnedCount = windows.filter(w => w.pinned).length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
          <Pin className="w-7 h-7 text-primary" />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-foreground">Always on Top</h1>
            <Switch checked={enabled} onCheckedChange={setEnabled} className="data-[state=checked]:bg-primary" />
          </div>
          <p className="text-muted-foreground mt-1">
            Pin windows to keep them above all other windows
          </p>
        </div>
      </div>

      {/* Shortcut */}
      <div className="tool-card">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-foreground">Toggle Pin Shortcut</h3>
            <p className="text-sm text-muted-foreground mt-0.5">Pin the focused window</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors">
            <ShortcutBadge keys={['Super', 'T']} />
          </button>
        </div>
      </div>

      {/* Active Windows */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="section-title mb-0">Active Windows</h2>
          <span className="text-xs text-muted-foreground">
            {pinnedCount} pinned
          </span>
        </div>

        <div className="tool-card divide-y divide-border">
          {windows.map((window) => (
            <div key={window.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                  window.pinned ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                }`}>
                  <AppWindow className="w-4 h-4" />
                </div>
                <span className="font-medium text-foreground">{window.title}</span>
                {window.pinned && (
                  <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide rounded-full bg-primary/10 text-primary">
                    Pinned
                  </span>
                )}
              </div>
              <button
                onClick={() => togglePin(window.id)}
                className={`p-2 rounded-lg transition-colors ${
                  window.pinned
                    ? 'text-primary hover:bg-primary/10'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                <Pin className={`w-4 h-4 ${window.pinned ? 'fill-current' : ''}`} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Options */}
      <div className="space-y-4">
        <h2 className="section-title">Behavior</h2>

        <div className="tool-card space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-foreground">Visual Indicator</h4>
              <p className="text-sm text-muted-foreground">Show border on pinned windows</p>
            </div>
            <Switch defaultChecked className="data-[state=checked]:bg-primary" />
          </div>

          <div className="h-px bg-border" />

          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-foreground">Remember Pinned State</h4>
              <p className="text-sm text-muted-foreground">Restore pins when app reopens</p>
            </div>
            <Switch className="data-[state=checked]:bg-primary" />
          </div>
        </div>
      </div>
    </div>
  );
}
