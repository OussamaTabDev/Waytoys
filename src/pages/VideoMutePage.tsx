import { useState } from 'react';
import { Switch } from '@/components/ui/switch';
import { ShortcutBadge } from '@/components/shared/ShortcutBadge';
import { Video, Mic, Camera, MicOff, CameraOff } from 'lucide-react';

export function VideoMutePage() {
  const [enabled, setEnabled] = useState(false);
  const [micMuted, setMicMuted] = useState(false);
  const [cameraMuted, setCameraMuted] = useState(false);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
          <Video className="w-7 h-7 text-primary" />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-foreground">Video Conference Mute</h1>
            <Switch checked={enabled} onCheckedChange={setEnabled} className="data-[state=checked]:bg-primary" />
          </div>
          <p className="text-muted-foreground mt-1">
            Global controls for your microphone and camera during video calls
          </p>
        </div>
      </div>

      {/* Quick Controls */}
      <div className="grid grid-cols-2 gap-4">
        <button
          onClick={() => setMicMuted(!micMuted)}
          className={`tool-card flex items-center gap-4 transition-all ${
            micMuted ? 'border-destructive/50' : 'border-success/50'
          }`}
        >
          <div className={`w-14 h-14 rounded-xl flex items-center justify-center transition-colors ${
            micMuted ? 'bg-destructive/10 text-destructive' : 'bg-success/10 text-success'
          }`}>
            {micMuted ? <MicOff className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
          </div>
          <div className="text-left">
            <h3 className="font-semibold text-foreground">Microphone</h3>
            <p className={`text-sm font-medium ${micMuted ? 'text-destructive' : 'text-success'}`}>
              {micMuted ? 'Muted' : 'Active'}
            </p>
          </div>
        </button>

        <button
          onClick={() => setCameraMuted(!cameraMuted)}
          className={`tool-card flex items-center gap-4 transition-all ${
            cameraMuted ? 'border-destructive/50' : 'border-success/50'
          }`}
        >
          <div className={`w-14 h-14 rounded-xl flex items-center justify-center transition-colors ${
            cameraMuted ? 'bg-destructive/10 text-destructive' : 'bg-success/10 text-success'
          }`}>
            {cameraMuted ? <CameraOff className="w-7 h-7" /> : <Camera className="w-7 h-7" />}
          </div>
          <div className="text-left">
            <h3 className="font-semibold text-foreground">Camera</h3>
            <p className={`text-sm font-medium ${cameraMuted ? 'text-destructive' : 'text-success'}`}>
              {cameraMuted ? 'Off' : 'On'}
            </p>
          </div>
        </button>
      </div>

      {/* Shortcuts */}
      <div className="tool-card">
        <h3 className="font-semibold text-foreground mb-4">Shortcuts</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
            <span className="text-sm text-muted-foreground">Toggle Mute</span>
            <ShortcutBadge keys={['Ctrl', 'Shift', 'M']} size="sm" />
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
            <span className="text-sm text-muted-foreground">Toggle Camera</span>
            <ShortcutBadge keys={['Ctrl', 'Shift', 'O']} size="sm" />
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
            <span className="text-sm text-muted-foreground">Mute All</span>
            <ShortcutBadge keys={['Ctrl', 'Shift', 'A']} size="sm" />
          </div>
        </div>
      </div>

      {/* Options */}
      <div className="space-y-4">
        <h2 className="section-title">Options</h2>

        <div className="tool-card space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-foreground">Show Overlay</h4>
              <p className="text-sm text-muted-foreground">Display status on screen during calls</p>
            </div>
            <Switch defaultChecked className="data-[state=checked]:bg-primary" />
          </div>

          <div className="h-px bg-border" />

          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-foreground">Push-to-Talk Mode</h4>
              <p className="text-sm text-muted-foreground">Hold key to unmute temporarily</p>
            </div>
            <Switch className="data-[state=checked]:bg-primary" />
          </div>

          <div className="h-px bg-border" />

          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-foreground">Play Sound on Toggle</h4>
              <p className="text-sm text-muted-foreground">Audio feedback when muting</p>
            </div>
            <Switch defaultChecked className="data-[state=checked]:bg-primary" />
          </div>
        </div>
      </div>
    </div>
  );
}
