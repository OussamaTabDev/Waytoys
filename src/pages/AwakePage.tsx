import { useState } from 'react';
import { Switch } from '@/components/ui/switch';
import { ShortcutBadge } from '@/components/shared/ShortcutBadge';
import { Coffee, Clock, Timer } from 'lucide-react';

const durations = [
  { id: '30m', label: '30 minutes', minutes: 30 },
  { id: '1h', label: '1 hour', minutes: 60 },
  { id: '2h', label: '2 hours', minutes: 120 },
  { id: '4h', label: '4 hours', minutes: 240 },
  { id: 'indefinite', label: 'Indefinitely', minutes: -1 },
];

export function AwakePage() {
  const [enabled, setEnabled] = useState(true);
  const [selectedDuration, setSelectedDuration] = useState('1h');
  const [isActive, setIsActive] = useState(false);
  const [remainingTime, setRemainingTime] = useState('47:23');

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
          <Coffee className="w-7 h-7 text-primary" />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-foreground">Awake</h1>
            <Switch checked={enabled} onCheckedChange={setEnabled} className="data-[state=checked]:bg-primary" />
          </div>
          <p className="text-muted-foreground mt-1">
            Keep your computer awake and prevent the screen from sleeping
          </p>
        </div>
      </div>

      {/* Status Card */}
      <div className={`tool-card transition-all ${isActive ? 'border-primary/50 glow-primary' : ''}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${
              isActive ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'
            }`}>
              {isActive ? <Timer className="w-6 h-6" /> : <Clock className="w-6 h-6" />}
            </div>
            <div>
              <h3 className="font-semibold text-foreground">
                {isActive ? 'Keeping Awake' : 'Sleep Allowed'}
              </h3>
              {isActive && (
                <p className="text-sm text-primary font-mono">{remainingTime} remaining</p>
              )}
            </div>
          </div>
          <button
            onClick={() => setIsActive(!isActive)}
            className={`px-6 py-2.5 rounded-lg font-medium transition-all ${
              isActive
                ? 'bg-destructive/10 text-destructive hover:bg-destructive/20'
                : 'bg-primary text-primary-foreground hover:bg-primary/90'
            }`}
          >
            {isActive ? 'Stop' : 'Start'}
          </button>
        </div>
      </div>

      {/* Shortcut */}
      <div className="tool-card">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-foreground">Toggle Shortcut</h3>
            <p className="text-sm text-muted-foreground mt-0.5">Quick toggle from anywhere</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors">
            <ShortcutBadge keys={['Ctrl', 'Alt', 'A']} />
          </button>
        </div>
      </div>

      {/* Duration Selection */}
      <div className="space-y-4">
        <h2 className="section-title">Duration</h2>

        <div className="grid grid-cols-5 gap-3">
          {durations.map((duration) => (
            <button
              key={duration.id}
              onClick={() => setSelectedDuration(duration.id)}
              className={`px-3 py-3 rounded-xl border-2 text-sm font-medium transition-all ${
                selectedDuration === duration.id
                  ? 'border-primary bg-primary/5 text-primary'
                  : 'border-border text-muted-foreground hover:border-muted-foreground/30'
              }`}
            >
              {duration.label}
            </button>
          ))}
        </div>
      </div>

      {/* Options */}
      <div className="space-y-4">
        <h2 className="section-title">Options</h2>

        <div className="tool-card space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-foreground">Keep Screen On</h4>
              <p className="text-sm text-muted-foreground">Prevent display from turning off</p>
            </div>
            <Switch defaultChecked className="data-[state=checked]:bg-primary" />
          </div>

          <div className="h-px bg-border" />

          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-foreground">Show in System Tray</h4>
              <p className="text-sm text-muted-foreground">Display active status icon</p>
            </div>
            <Switch defaultChecked className="data-[state=checked]:bg-primary" />
          </div>

          <div className="h-px bg-border" />

          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-foreground">Auto-stop on Battery</h4>
              <p className="text-sm text-muted-foreground">Stop when unplugged to save power</p>
            </div>
            <Switch className="data-[state=checked]:bg-primary" />
          </div>
        </div>
      </div>
    </div>
  );
}
