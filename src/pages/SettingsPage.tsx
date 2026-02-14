import { Switch } from '@/components/ui/switch';
import { Settings, Globe, Zap, Bug, Shield } from 'lucide-react';
import { useAppStore } from '@/stores/appStore';

export function SettingsPage() {
  const { settings, updateSettings } = useAppStore();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">General Settings</h1>
        <p className="text-muted-foreground mt-1">
          Configure application behavior and preferences
        </p>
      </div>

      {/* Startup */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-muted-foreground" />
          <h2 className="section-title mb-0">Startup</h2>
        </div>
        
        <div className="tool-card space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-foreground">Start on Boot</h4>
              <p className="text-sm text-muted-foreground">Launch WayToys when you log in</p>
            </div>
            <Switch 
              checked={settings.startOnBoot}
              onCheckedChange={(checked) => updateSettings({ startOnBoot: checked })}
              className="data-[state=checked]:bg-primary" 
            />
          </div>

          <div className="h-px bg-border" />

          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-foreground">Start Minimized</h4>
              <p className="text-sm text-muted-foreground">Hide to tray on startup</p>
            </div>
            <Switch 
              checked={settings.startMinimized}
              onCheckedChange={(checked) => updateSettings({ startMinimized: checked })}
              className="data-[state=checked]:bg-primary" 
            />
          </div>

          <div className="h-px bg-border" />

          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-foreground">Check for Updates</h4>
              <p className="text-sm text-muted-foreground">Automatically check for new versions</p>
            </div>
            <Switch 
              checked={settings.checkUpdates}
              onCheckedChange={(checked) => updateSettings({ checkUpdates: checked })}
              className="data-[state=checked]:bg-primary" 
            />
          </div>
        </div>
      </div>

      {/* Language */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-muted-foreground" />
          <h2 className="section-title mb-0">Language & Region</h2>
        </div>
        
        <div className="tool-card space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-foreground">Language</h4>
              <p className="text-sm text-muted-foreground">Interface language</p>
            </div>
            <select 
              value={settings.language}
              onChange={(e) => updateSettings({ language: e.target.value })}
              className="px-3 py-2 rounded-lg bg-muted border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              <option value="English">English</option>
              <option value="Español">Español</option>
              <option value="Français">Français</option>
              <option value="Deutsch">Deutsch</option>
              <option value="日本語">日本語</option>
            </select>
          </div>
        </div>
      </div>

      {/* Performance */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Settings className="w-4 h-4 text-muted-foreground" />
          <h2 className="section-title mb-0">Performance</h2>
        </div>
        
        <div className="tool-card space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-foreground">Animations</h4>
              <p className="text-sm text-muted-foreground">UI animation speed</p>
            </div>
            <select 
              value={settings.animations}
              onChange={(e) => updateSettings({ animations: e.target.value as 'normal' | 'fast' | 'reduced' | 'off' })}
              className="px-3 py-2 rounded-lg bg-muted border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              <option value="normal">Normal</option>
              <option value="fast">Fast</option>
              <option value="reduced">Reduced</option>
              <option value="off">Off</option>
            </select>
          </div>

          <div className="h-px bg-border" />

          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-foreground">Hardware Acceleration</h4>
              <p className="text-sm text-muted-foreground">Use GPU for rendering</p>
            </div>
            <Switch 
              checked={settings.hardwareAcceleration}
              onCheckedChange={(checked) => updateSettings({ hardwareAcceleration: checked })}
              className="data-[state=checked]:bg-primary" 
            />
          </div>
        </div>
      </div>

      {/* Advanced */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Bug className="w-4 h-4 text-muted-foreground" />
          <h2 className="section-title mb-0">Advanced</h2>
        </div>
        
        <div className="tool-card space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-foreground">Debug Mode</h4>
              <p className="text-sm text-muted-foreground">Show detailed logs and diagnostics</p>
            </div>
            <Switch 
              checked={settings.debugMode}
              onCheckedChange={(checked) => updateSettings({ debugMode: checked })}
              className="data-[state=checked]:bg-primary" 
            />
          </div>

          <div className="h-px bg-border" />

          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-foreground">Send Anonymous Usage Data</h4>
              <p className="text-sm text-muted-foreground">Help improve WayToys</p>
            </div>
            <Switch 
              checked={settings.sendUsageData}
              onCheckedChange={(checked) => updateSettings({ sendUsageData: checked })}
              className="data-[state=checked]:bg-primary" 
            />
          </div>
        </div>
      </div>

      {/* Privacy */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-muted-foreground" />
          <h2 className="section-title mb-0">Privacy</h2>
        </div>
        
        <div className="tool-card">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-foreground">Clear All Data</h4>
              <p className="text-sm text-muted-foreground">Reset settings and history</p>
            </div>
            <button 
              onClick={() => {
                if (confirm('Are you sure you want to reset all settings?')) {
                  localStorage.removeItem('waytoys-storage');
                  window.location.reload();
                }
              }}
              className="px-4 py-2 text-sm font-medium text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
            >
              Clear Data
            </button>
          </div>
        </div>
      </div>

      {/* Version */}
      <div className="p-4 rounded-xl bg-muted/30 border border-border text-center">
        <p className="text-sm text-muted-foreground">
          WayToys v1.0.0 • Built with ❤️ for Linux
        </p>
      </div>
    </div>
  );
}