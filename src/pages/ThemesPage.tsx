import { useState, useRef } from 'react';
import { useAppStore, Theme, TopBarConfig, SidebarConfig, CommandPaletteConfig } from '@/stores/appStore';
import { 
  Check, Palette, Type, Maximize2, Layers, Sun, Moon, Square, 
  Sparkles, Gauge, Eye, Download, Upload, RotateCcw, Save,
  Monitor, CircleDot, Minus, Pipette, Play, Zap, AppWindow, X,
  PanelTop, Search, Bell, Settings, PanelLeft, Keyboard, Puzzle, Terminal, Paintbrush
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';

// ============ Configuration Data ============

const themePresets = [
  { 
    id: 'gnome' as const, 
    name: 'GNOME', 
    description: 'Rounded corners, minimal layout, soft shadows, spacious',
    features: ['Rounded corners', 'Minimal', 'Soft shadows', 'Spacious'],
    preview: { bg: '#1e1e1e', accent: '#3584e4', radius: '16px', density: 'spacious' }
  },
  { 
    id: 'kde' as const, 
    name: 'KDE Plasma', 
    description: 'Sharp corners, dense layout, high information density',
    features: ['Sharp corners', 'Dense', 'Configurable', 'Detailed'],
    preview: { bg: '#1b1e20', accent: '#3daee9', radius: '4px', density: 'compact' }
  },
  { 
    id: 'mint' as const, 
    name: 'Linux Mint', 
    description: 'Soft rounded corners, traditional spacing, familiar look',
    features: ['Soft rounded', 'Traditional', 'Familiar', 'Subtle'],
    preview: { bg: '#2f2f2f', accent: '#8bb158', radius: '8px', density: 'comfortable' }
  },
  { 
    id: 'custom' as const, 
    name: 'Custom', 
    description: 'Fully user-controlled, unlocks all advanced options',
    features: ['Full control', 'Custom colors', 'Custom spacing', 'Your style'],
    preview: { bg: '#0f1419', accent: '#2dd4bf', radius: '12px', density: 'comfortable' }
  },
];

const accentColors = [
  { id: 'gnome-blue', color: '#3584e4', name: 'GNOME Blue' },
  { id: 'kde-blue', color: '#3daee9', name: 'KDE Blue' },
  { id: 'mint-green', color: '#8bb158', name: 'Mint Green' },
  { id: 'teal', color: '#2dd4bf', name: 'Teal' },
  { id: 'purple', color: '#8b5cf6', name: 'Violet' },
  { id: 'orange', color: '#f97316', name: 'Orange' },
  { id: 'pink', color: '#ec4899', name: 'Pink' },
  { id: 'red', color: '#ef4444', name: 'Red' },
];

const radiusOptions: { id: Theme['radius']; label: string; icon: React.ReactNode; value: string }[] = [
  { id: 'sharp', label: 'Sharp', icon: <Square className="w-4 h-4" />, value: '4px' },
  { id: 'rounded', label: 'Rounded', icon: <Square className="w-4 h-4 rounded" />, value: '8px' },
  { id: 'pill', label: 'Pill', icon: <Square className="w-4 h-4 rounded-full" />, value: '16px' },
];

const fontOptions = [
  { value: 'Inter', label: 'Inter', preview: 'Modern, clean' },
  { value: 'Cantarell', label: 'Cantarell', preview: 'GNOME default' },
  { value: 'Noto Sans', label: 'Noto Sans', preview: 'KDE default' },
  { value: 'Ubuntu', label: 'Ubuntu', preview: 'Ubuntu/Mint' },
  { value: 'system-ui', label: 'System Default', preview: 'OS native' },
];

const monoFontOptions = [
  { value: 'JetBrains Mono', label: 'JetBrains Mono' },
  { value: 'Fira Code', label: 'Fira Code' },
  { value: 'Hack', label: 'Hack' },
  { value: 'Ubuntu Mono', label: 'Ubuntu Mono' },
  { value: 'monospace', label: 'System Default' },
];

// ============ Section Components ============

function SectionHeader({ icon: Icon, title }: { icon: React.ElementType; title: string }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <Icon className="w-4 h-4 text-muted-foreground" />
      <h2 className="text-sm font-semibold text-foreground uppercase tracking-wide">{title}</h2>
    </div>
  );
}

function OptionRow({ 
  label, 
  description, 
  children 
}: { 
  label: string; 
  description?: string; 
  children: React.ReactNode 
}) {
  return (
    <div className="flex items-center justify-between py-3">
      <div className="flex-1 min-w-0">
        <h4 className="font-medium text-foreground text-sm">{label}</h4>
        {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
      </div>
      <div className="flex-shrink-0 ml-4">{children}</div>
    </div>
  );
}

function SegmentedControl<T extends string>({ 
  options, 
  value, 
  onChange 
}: { 
  options: { id: T; label: string; icon?: React.ReactNode }[]; 
  value: T; 
  onChange: (v: T) => void 
}) {
  return (
    <div className="flex bg-muted rounded-lg p-1 gap-1">
      {options.map((opt) => (
        <button
          key={opt.id}
          onClick={() => onChange(opt.id)}
          className={cn(
            'flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-all',
            value === opt.id
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          {opt.icon}
          {opt.label}
        </button>
      ))}
    </div>
  );
}

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('tool-card', className)}>
      {children}
    </div>
  );
}

function Divider() {
  return <div className="h-px bg-border my-1" />;
}

// ============ Live Preview ============

function LivePreview({ theme }: { theme: Theme }) {
  const getRadiusValue = () => {
    if (theme.radius === 'custom') return `${theme.customRadius}px`;
    return theme.radius === 'sharp' ? '4px' : theme.radius === 'rounded' ? '8px' : '16px';
  };

  const radius = getRadiusValue();
  const showShadow = theme.enableShadows;
  const showGlow = theme.enableGlow;

  return (
    <div 
      className="p-4 rounded-xl border border-border"
      style={{
        background: theme.mode === 'light' 
          ? 'linear-gradient(145deg, hsl(210 40% 98%), hsl(210 25% 94%))' 
          : 'linear-gradient(145deg, hsl(220 18% 12%), hsl(220 18% 9%))',
      }}
    >
      <h3 className="text-sm font-medium text-foreground mb-4">Live Preview</h3>
      
      <div className="space-y-4">
        {/* Buttons */}
        <div className="flex gap-2 flex-wrap">
          <button 
            className="px-4 py-2 font-medium text-sm transition-all"
            style={{ 
              backgroundColor: theme.accent,
              color: '#fff',
              borderRadius: radius,
              boxShadow: showGlow ? `0 4px 20px ${theme.accent}40` : showShadow ? '0 2px 8px rgba(0,0,0,0.2)' : 'none',
            }}
          >
            Primary Button
          </button>
          <button 
            className="px-4 py-2 font-medium text-sm bg-muted text-foreground border transition-all"
            style={{ 
              borderRadius: radius,
              borderColor: theme.enableBorders ? 'hsl(var(--border))' : 'transparent',
              borderWidth: `${theme.borderThickness}px`,
            }}
          >
            Secondary
          </button>
        </div>

        {/* Card */}
        <div 
          className="p-3 bg-card border text-sm"
          style={{ 
            borderRadius: radius,
            borderColor: theme.enableBorders ? 'hsl(var(--border))' : 'transparent',
            boxShadow: showShadow ? '0 4px 12px rgba(0,0,0,0.15)' : 'none',
          }}
        >
          <div className="font-medium text-foreground">Card Element</div>
          <div className="text-xs text-muted-foreground mt-1">With configurable styling</div>
        </div>

        {/* Toolbar */}
        <div 
          className="flex items-center gap-2 p-2 bg-muted/50"
          style={{ borderRadius: radius }}
        >
          <div 
            className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
            style={{ borderRadius: `calc(${radius} - 4px)` }}
          >
            <Play className="w-4 h-4" />
          </div>
          <div className="flex-1 h-1 bg-muted rounded-full">
            <div 
              className="h-full w-1/3 rounded-full" 
              style={{ backgroundColor: theme.accent }}
            />
          </div>
          <span 
            className="text-xs px-2 py-1 bg-muted border border-border"
            style={{ 
              borderRadius: `calc(${radius} - 4px)`,
              fontFamily: 'var(--font-mono)',
            }}
          >
            Ctrl+K
          </span>
        </div>
      </div>
    </div>
  );
}

// ============ Main Component ============

export function ThemesPage() {
  const { 
    currentTheme, 
    setTheme, 
    applyThemePreset, 
    resetToPreset, 
    resetAll,
    exportTheme,
    importTheme,
    saveProfile,
    savedProfiles,
    loadProfile,
    deleteProfile,
  } = useAppStore();

  const [customHex, setCustomHex] = useState(currentTheme.accent);
  const [profileName, setProfileName] = useState('');
  const [showProfileInput, setShowProfileInput] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const json = exportTheme();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'waytoys-theme.json';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Theme exported');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const json = ev.target?.result as string;
      if (importTheme(json)) {
        toast.success('Theme imported');
      } else {
        toast.error('Invalid theme file');
      }
    };
    reader.readAsText(file);
  };

  const handleSaveProfile = () => {
    if (!profileName.trim()) return;
    saveProfile(profileName.trim());
    setProfileName('');
    setShowProfileInput(false);
    toast.success('Profile saved');
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Appearance</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Customize the look and feel to match your desktop environment
        </p>
      </div>

      {/* Desktop Theme Presets */}
      <section>
        <SectionHeader icon={Monitor} title="Desktop Theme" />
        <div className="grid grid-cols-2 gap-3">
          {themePresets.map((preset) => (
            <button
              key={preset.id}
              onClick={() => applyThemePreset(preset.id)}
              className={cn(
                'relative p-4 text-left transition-all overflow-hidden border-2',
                'rounded-xl',
                currentTheme.preset === preset.id
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-muted-foreground/40 bg-card/50'
              )}
            >
              {/* Mini Preview */}
              <div 
                className="w-full h-14 rounded-lg mb-3 flex items-end p-2 gap-1"
                style={{ backgroundColor: preset.preview.bg }}
              >
                <div 
                  className="h-2.5 w-10"
                  style={{ backgroundColor: preset.preview.accent, borderRadius: preset.preview.radius }}
                />
                <div 
                  className="h-2.5 w-14"
                  style={{ backgroundColor: '#444', borderRadius: preset.preview.radius }}
                />
                <div 
                  className="h-2.5 w-6"
                  style={{ backgroundColor: '#333', borderRadius: preset.preview.radius }}
                />
              </div>
              
              {currentTheme.preset === preset.id && (
                <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                  <Check className="w-3 h-3 text-primary-foreground" />
                </div>
              )}
              
              <h3 className="font-semibold text-foreground text-sm">{preset.name}</h3>
              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{preset.description}</p>
              
              <div className="flex flex-wrap gap-1 mt-2">
                {preset.features.slice(0, 3).map((f) => (
                  <span key={f} className="text-[10px] px-1.5 py-0.5 bg-muted rounded text-muted-foreground">
                    {f}
                  </span>
                ))}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Accent & Color System */}
      <section>
        <SectionHeader icon={Palette} title="Accent & Color System" />
        <Card>
          <OptionRow label="Accent Color" description="Primary accent used throughout the UI">
            <div className="flex gap-2">
              {accentColors.map((c) => (
                <button
                  key={c.id}
                  onClick={() => {
                    setTheme({ accent: c.color });
                    setCustomHex(c.color);
                  }}
                  className={cn(
                    'w-7 h-7 rounded-lg border-2 transition-all flex items-center justify-center',
                    currentTheme.accent === c.color ? 'border-foreground scale-110' : 'border-transparent hover:scale-105'
                  )}
                  style={{ backgroundColor: c.color }}
                  title={c.name}
                >
                  {currentTheme.accent === c.color && <Check className="w-3 h-3 text-white drop-shadow" />}
                </button>
              ))}
            </div>
          </OptionRow>
          
          <Divider />
          
          <OptionRow label="Custom Color" description="Enter hex or use color picker">
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={customHex}
                onChange={(e) => {
                  setCustomHex(e.target.value);
                  setTheme({ accent: e.target.value });
                }}
                className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent"
              />
              <input
                type="text"
                value={customHex}
                onChange={(e) => {
                  setCustomHex(e.target.value);
                  if (/^#[0-9A-Fa-f]{6}$/.test(e.target.value)) {
                    setTheme({ accent: e.target.value });
                  }
                }}
                className="w-24 px-2 py-1.5 text-xs font-mono bg-muted border border-border rounded-md"
                placeholder="#000000"
              />
              <button className="p-1.5 rounded-md hover:bg-muted transition-colors" title="Eyedropper">
                <Pipette className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>
          </OptionRow>
          
          <Divider />
          
          <OptionRow label="Follow System Accent" description="Use accent color from desktop environment">
            <Switch 
              checked={currentTheme.followSystemAccent}
              onCheckedChange={(v) => setTheme({ followSystemAccent: v })}
            />
          </OptionRow>
          
          <Divider />
          
          <OptionRow label="Accent Usage" description="Where to apply the accent color">
            <SegmentedControl
              options={[
                { id: 'buttons' as const, label: 'Buttons' },
                { id: 'buttons-highlights' as const, label: 'Buttons + Highlights' },
                { id: 'full' as const, label: 'Full UI' },
              ]}
              value={currentTheme.accentUsage}
              onChange={(v) => setTheme({ accentUsage: v })}
            />
          </OptionRow>
        </Card>
      </section>

      {/* Corner Radius */}
      <section>
        <SectionHeader icon={Maximize2} title="Corner Radius" />
        <Card>
          <div className="flex gap-3 mb-4">
            {radiusOptions.map((opt) => (
              <button
                key={opt.id}
                onClick={() => setTheme({ radius: opt.id })}
                className={cn(
                  'flex-1 p-3 rounded-xl border-2 transition-all flex flex-col items-center gap-2',
                  currentTheme.radius === opt.id
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-muted-foreground/30'
                )}
              >
                <div 
                  className="w-12 h-8 bg-muted-foreground/20"
                  style={{ borderRadius: opt.value }}
                />
                <span className="text-xs font-medium">{opt.label}</span>
              </button>
            ))}
            <button
              onClick={() => setTheme({ radius: 'custom' })}
              className={cn(
                'flex-1 p-3 rounded-xl border-2 transition-all flex flex-col items-center gap-2',
                currentTheme.radius === 'custom'
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-muted-foreground/30'
              )}
            >
              <div 
                className="w-12 h-8 bg-muted-foreground/20"
                style={{ borderRadius: `${currentTheme.customRadius}px` }}
              />
              <span className="text-xs font-medium">Custom</span>
            </button>
          </div>
          
          {currentTheme.radius === 'custom' && (
            <OptionRow label="Custom Radius" description={`${currentTheme.customRadius}px`}>
              <Slider
                value={[currentTheme.customRadius]}
                onValueChange={([v]) => setTheme({ customRadius: v })}
                min={0}
                max={24}
                step={1}
                className="w-40"
              />
            </OptionRow>
          )}
        </Card>
      </section>

      {/* Window Decorations */}
      <section>
        <SectionHeader icon={AppWindow} title="Window Decorations" />
        <Card>
          <OptionRow label="Show Window Controls" description="Close, minimize, maximize buttons in title bar">
            <Switch
              checked={currentTheme.windowControls?.enabled ?? true}
              onCheckedChange={(v) => setTheme({ windowControls: { ...currentTheme.windowControls ?? { enabled: true, layout: 'right', style: 'gnome', showClose: true, showMinimize: true, showMaximize: true }, enabled: v } })}
            />
          </OptionRow>

          {(currentTheme.windowControls?.enabled ?? true) && (
            <>
              <Divider />
              <OptionRow label="Button Layout" description="Position of window control buttons">
                <SegmentedControl
                  options={[
                    { id: 'left' as const, label: 'Left' },
                    { id: 'right' as const, label: 'Right' },
                  ]}
                  value={currentTheme.windowControls?.layout ?? 'right'}
                  onChange={(v) => setTheme({ windowControls: { ...currentTheme.windowControls ?? { enabled: true, layout: 'right', style: 'gnome', showClose: true, showMinimize: true, showMaximize: true }, layout: v } })}
                />
              </OptionRow>

              <Divider />
              <OptionRow label="Style" description="Visual style of window controls">
                <SegmentedControl
                  options={[
                    { id: 'gnome' as const, label: 'GNOME' },
                    { id: 'kde' as const, label: 'KDE' },
                    { id: 'macos' as const, label: 'macOS' },
                    { id: 'windows' as const, label: 'Windows' },
                  ]}
                  value={currentTheme.windowControls?.style ?? 'gnome'}
                  onChange={(v) => setTheme({ windowControls: { ...currentTheme.windowControls ?? { enabled: true, layout: 'right', style: 'gnome', showClose: true, showMinimize: true, showMaximize: true }, style: v } })}
                />
              </OptionRow>

              <Divider />
              <div className="py-3">
                <h4 className="font-medium text-foreground text-sm mb-3">Visible Buttons</h4>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 text-sm">
                    <Switch
                      checked={currentTheme.windowControls?.showClose ?? true}
                      onCheckedChange={(v) => setTheme({ windowControls: { ...currentTheme.windowControls ?? { enabled: true, layout: 'right', style: 'gnome', showClose: true, showMinimize: true, showMaximize: true }, showClose: v } })}
                    />
                    <span className="flex items-center gap-1 text-muted-foreground"><X className="w-3 h-3" /> Close</span>
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <Switch
                      checked={currentTheme.windowControls?.showMinimize ?? true}
                      onCheckedChange={(v) => setTheme({ windowControls: { ...currentTheme.windowControls ?? { enabled: true, layout: 'right', style: 'gnome', showClose: true, showMinimize: true, showMaximize: true }, showMinimize: v } })}
                    />
                    <span className="flex items-center gap-1 text-muted-foreground"><Minus className="w-3 h-3" /> Minimize</span>
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <Switch
                      checked={currentTheme.windowControls?.showMaximize ?? true}
                      onCheckedChange={(v) => setTheme({ windowControls: { ...currentTheme.windowControls ?? { enabled: true, layout: 'right', style: 'gnome', showClose: true, showMinimize: true, showMaximize: true }, showMaximize: v } })}
                    />
                    <span className="flex items-center gap-1 text-muted-foreground"><Maximize2 className="w-3 h-3" /> Maximize</span>
                  </label>
                </div>
              </div>

              <Divider />
              <div className="py-3">
                <p className="text-xs text-muted-foreground bg-muted/50 rounded-lg px-3 py-2">
                  Hyprland / tiling WMs: Set style to "GNOME" and disable all buttons, or disable window controls entirely.
                  These are placeholder controls — they will be wired to Tauri window APIs when integrated.
                </p>
              </div>
            </>
          )}
        </Card>
      </section>

      {/* Top Bar */}
      <section>
        <SectionHeader icon={PanelTop} title="Top Bar" />
        <Card>
          <OptionRow label="Show Page Title" description="Display current page name in the top bar">
            <Switch
              checked={currentTheme.topBar?.showPageTitle ?? true}
              onCheckedChange={(v) => setTheme({ topBar: { ...currentTheme.topBar, showPageTitle: v } as TopBarConfig })}
            />
          </OptionRow>

          <Divider />

          <OptionRow label="Show Search Bar" description="Toggle the search input">
            <Switch
              checked={currentTheme.topBar?.showSearch ?? true}
              onCheckedChange={(v) => setTheme({ topBar: { ...currentTheme.topBar, showSearch: v } as TopBarConfig })}
            />
          </OptionRow>

          {(currentTheme.topBar?.showSearch ?? true) && (
            <>
              <Divider />
              <OptionRow label="Search Position" description="Where the search bar appears">
                <SegmentedControl
                  options={[
                    { id: 'left' as const, label: 'Left' },
                    { id: 'center' as const, label: 'Center' },
                    { id: 'right' as const, label: 'Right' },
                  ]}
                  value={currentTheme.topBar?.searchPosition ?? 'center'}
                  onChange={(v) => setTheme({ topBar: { ...currentTheme.topBar, searchPosition: v } as TopBarConfig })}
                />
              </OptionRow>
            </>
          )}

          <Divider />

          <OptionRow label="Show Notifications" description="Notification bell icon">
            <Switch
              checked={currentTheme.topBar?.showNotifications ?? true}
              onCheckedChange={(v) => setTheme({ topBar: { ...currentTheme.topBar, showNotifications: v } as TopBarConfig })}
            />
          </OptionRow>

          <Divider />

          <OptionRow label="Show Settings Button" description="Quick settings gear icon">
            <Switch
              checked={currentTheme.topBar?.showSettingsButton ?? true}
              onCheckedChange={(v) => setTheme({ topBar: { ...currentTheme.topBar, showSettingsButton: v } as TopBarConfig })}
            />
          </OptionRow>

          <Divider />

          <OptionRow label="Show Appearance Button" description="Quick access to theme settings">
            <Switch
              checked={currentTheme.topBar?.showAppearanceButton ?? true}
              onCheckedChange={(v) => setTheme({ topBar: { ...currentTheme.topBar, showAppearanceButton: v } as TopBarConfig })}
            />
          </OptionRow>

          <Divider />

          <OptionRow label="Show Plugins Button" description="Quick access to plugins">
            <Switch
              checked={currentTheme.topBar?.showPluginsButton ?? false}
              onCheckedChange={(v) => setTheme({ topBar: { ...currentTheme.topBar, showPluginsButton: v } as TopBarConfig })}
            />
          </OptionRow>

          <Divider />

          <OptionRow label="Show Shortcuts Button" description="Quick access to keyboard shortcuts">
            <Switch
              checked={currentTheme.topBar?.showShortcutsButton ?? false}
              onCheckedChange={(v) => setTheme({ topBar: { ...currentTheme.topBar, showShortcutsButton: v } as TopBarConfig })}
            />
          </OptionRow>

          <Divider />

          <OptionRow label="Quick Links Position" description="Where quick-access icons appear">
            <SegmentedControl
              options={[
                { id: 'left' as const, label: 'Left' },
                { id: 'right' as const, label: 'Right' },
              ]}
              value={currentTheme.topBar?.quickLinksPosition ?? 'right'}
              onChange={(v) => setTheme({ topBar: { ...currentTheme.topBar, quickLinksPosition: v } as TopBarConfig })}
            />
          </OptionRow>

          <Divider />

          <OptionRow label="Height" description="Top bar height">
            <SegmentedControl
              options={[
                { id: 'compact' as const, label: 'Compact' },
                { id: 'default' as const, label: 'Default' },
                { id: 'tall' as const, label: 'Tall' },
              ]}
              value={currentTheme.topBar?.height ?? 'default'}
              onChange={(v) => setTheme({ topBar: { ...currentTheme.topBar, height: v } as TopBarConfig })}
            />
          </OptionRow>

          <Divider />

          <OptionRow label="Bottom Divider" description="Show border line under top bar">
            <Switch
              checked={currentTheme.topBar?.showDivider ?? true}
              onCheckedChange={(v) => setTheme({ topBar: { ...currentTheme.topBar, showDivider: v } as TopBarConfig })}
            />
          </OptionRow>

          <Divider />

          <OptionRow label="Backdrop Blur" description="Frosted glass effect on the top bar">
            <Switch
              checked={currentTheme.topBar?.backdropBlur ?? true}
              onCheckedChange={(v) => setTheme({ topBar: { ...currentTheme.topBar, backdropBlur: v } as TopBarConfig })}
            />
          </OptionRow>
        </Card>
      </section>

      {/* Command Palette */}
      <section>
        <SectionHeader icon={Terminal} title="Command Palette" />
        <Card>
          <OptionRow label="Position" description="Where the palette appears on screen">
            <SegmentedControl
              options={[
                { id: 'top' as const, label: 'Top' },
                { id: 'center' as const, label: 'Center' },
                { id: 'bottom' as const, label: 'Bottom' },
              ]}
              value={currentTheme.commandPalette?.position ?? 'top'}
              onChange={(v) => setTheme({ commandPalette: { ...currentTheme.commandPalette, position: v } as CommandPaletteConfig })}
            />
          </OptionRow>

          <Divider />

          <OptionRow label="Backdrop Blur" description="Frosted glass effect behind palette">
            <Switch
              checked={currentTheme.commandPalette?.backdropBlur ?? true}
              onCheckedChange={(v) => setTheme({ commandPalette: { ...currentTheme.commandPalette, backdropBlur: v } as CommandPaletteConfig })}
            />
          </OptionRow>

          {(currentTheme.commandPalette?.backdropBlur ?? true) && (
            <>
              <Divider />
              <OptionRow label="Blur Amount" description={`${currentTheme.commandPalette?.blurAmount ?? 2}px`}>
                <Slider
                  value={[currentTheme.commandPalette?.blurAmount ?? 2]}
                  onValueChange={([v]) => setTheme({ commandPalette: { ...currentTheme.commandPalette, blurAmount: v } as CommandPaletteConfig })}
                  min={1}
                  max={20}
                  step={1}
                  className="w-32"
                />
              </OptionRow>
            </>
          )}

          <Divider />

          <OptionRow label="Width" description="Palette panel width">
            <SegmentedControl
              options={[
                { id: 'narrow' as const, label: 'Narrow' },
                { id: 'default' as const, label: 'Default' },
                { id: 'wide' as const, label: 'Wide' },
              ]}
              value={currentTheme.commandPalette?.width ?? 'default'}
              onChange={(v) => setTheme({ commandPalette: { ...currentTheme.commandPalette, width: v } as CommandPaletteConfig })}
            />
          </OptionRow>
        </Card>
      </section>

      {/* Tool Card Styling - removed, merged into Layout & Surfaces below */}

      {/* Sidebar */}
      <section>
        <SectionHeader icon={PanelLeft} title="Sidebar" />
        <Card>
          <OptionRow label="Collapsible" description="Allow sidebar to be collapsed">
            <Switch
              checked={currentTheme.sidebar?.collapsible ?? true}
              onCheckedChange={(v) => setTheme({ sidebar: { ...currentTheme.sidebar, collapsible: v } as SidebarConfig })}
            />
          </OptionRow>

          <Divider />

          <OptionRow label="Icon-Only Mode" description="Show only icons in sidebar">
            <Switch
              checked={currentTheme.sidebar?.iconOnly ?? false}
              onCheckedChange={(v) => setTheme({ sidebar: { ...currentTheme.sidebar, iconOnly: v, collapsed: v } as SidebarConfig })}
            />
          </OptionRow>

          <Divider />

          <OptionRow label="Width" description={`${currentTheme.sidebar?.width ?? 256}px`}>
            <Slider
              value={[currentTheme.sidebar?.width ?? 256]}
              onValueChange={([v]) => setTheme({ sidebar: { ...currentTheme.sidebar, width: v } as SidebarConfig })}
              min={200}
              max={320}
              step={8}
              className="w-40"
            />
          </OptionRow>

          <Divider />

          <OptionRow label="Position" description="Which side the sidebar appears on">
            <SegmentedControl
              options={[
                { id: 'left' as const, label: 'Left' },
                { id: 'right' as const, label: 'Right' },
              ]}
              value={currentTheme.sidebar?.position ?? 'left'}
              onChange={(v) => setTheme({ sidebar: { ...currentTheme.sidebar, position: v } as SidebarConfig })}
            />
          </OptionRow>

          <Divider />

          <OptionRow label="Style" description="Sidebar layout mode">
            <SegmentedControl
              options={[
                { id: 'default' as const, label: 'Full Height' },
                { id: 'below-topbar' as const, label: 'Below Top Bar' },
                { id: 'floating' as const, label: 'Floating' },
              ]}
              value={currentTheme.sidebar?.style ?? 'default'}
              onChange={(v) => setTheme({ sidebar: { ...currentTheme.sidebar, style: v } as SidebarConfig })}
            />
          </OptionRow>

          <Divider />

          <OptionRow label="Show Logo" description="Display app logo in sidebar header">
            <Switch
              checked={currentTheme.sidebar?.showLogo ?? true}
              onCheckedChange={(v) => setTheme({ sidebar: { ...currentTheme.sidebar, showLogo: v } as SidebarConfig })}
            />
          </OptionRow>

          <Divider />

          <OptionRow label="Show User Section" description="Display user info in sidebar footer">
            <Switch
              checked={currentTheme.sidebar?.showUserSection ?? true}
              onCheckedChange={(v) => setTheme({ sidebar: { ...currentTheme.sidebar, showUserSection: v } as SidebarConfig })}
            />
          </OptionRow>
        </Card>
      </section>

      {/* Window & Popup Corner Radius */}
      <section>
        <SectionHeader icon={Square} title="Window Corners" />
        <Card>
          <OptionRow label="Window Corner Radius" description={`${currentTheme.windowCornerRadius ?? 12}px`}>
            <Slider
              value={[currentTheme.windowCornerRadius ?? 12]}
              onValueChange={([v]) => setTheme({ windowCornerRadius: v })}
              min={0}
              max={24}
              step={1}
              className="w-40"
            />
          </OptionRow>
          <Divider />
          <OptionRow label="Popup Corner Radius" description={`${currentTheme.popupCornerRadius ?? 12}px — Clipboard, Color Picker, etc.`}>
            <Slider
              value={[currentTheme.popupCornerRadius ?? 12]}
              onValueChange={([v]) => setTheme({ popupCornerRadius: v })}
              min={0}
              max={24}
              step={1}
              className="w-40"
            />
          </OptionRow>
        </Card>
      </section>

      <section>
        <SectionHeader icon={Layers} title="Spacing & Density" />
        <Card>
          <OptionRow label="Spacing Density" description="Overall UI density">
            <SegmentedControl
              options={[
                { id: 'compact' as const, label: 'Compact' },
                { id: 'comfortable' as const, label: 'Comfortable' },
                { id: 'spacious' as const, label: 'Spacious' },
              ]}
              value={currentTheme.spacing}
              onChange={(v) => setTheme({ spacing: v })}
            />
          </OptionRow>
          
          <Divider />
          
          <OptionRow label="Padding Scale" description="Inner padding of elements">
            <SegmentedControl
              options={[
                { id: 'tight' as const, label: 'Tight' },
                { id: 'normal' as const, label: 'Normal' },
                { id: 'relaxed' as const, label: 'Relaxed' },
              ]}
              value={currentTheme.paddingScale}
              onChange={(v) => setTheme({ paddingScale: v })}
            />
          </OptionRow>
          
          <Divider />
          
          <OptionRow label="Element Height" description="Button and input heights">
            <SegmentedControl
              options={[
                { id: 'small' as const, label: 'Small' },
                { id: 'default' as const, label: 'Default' },
                { id: 'tall' as const, label: 'Tall' },
              ]}
              value={currentTheme.elementHeight}
              onChange={(v) => setTheme({ elementHeight: v })}
            />
          </OptionRow>
        </Card>
      </section>

      {/* Layout & Surfaces */}
      <section>
        <SectionHeader icon={Square} title="Layout & Surfaces" />
        <Card>
          <OptionRow label="Flat Style" description="Remove all shadows and elevation">
            <Switch 
              checked={currentTheme.surface === 'flat'}
              onCheckedChange={(v) => setTheme({ surface: v ? 'flat' : 'glass' })}
            />
          </OptionRow>
          
          <Divider />
          
          <OptionRow label="Enable Shadows" description="Drop shadows on cards and modals">
            <Switch 
              checked={currentTheme.enableShadows}
              onCheckedChange={(v) => setTheme({ enableShadows: v })}
            />
          </OptionRow>
          
          <Divider />
          
          <OptionRow label="Enable Glow Effects" description="Accent glow on interactive elements">
            <Switch 
              checked={currentTheme.enableGlow}
              onCheckedChange={(v) => setTheme({ enableGlow: v })}
            />
          </OptionRow>
          
          <Divider />
          
          <OptionRow label="Enable Borders" description="Visible borders on elements">
            <Switch 
              checked={currentTheme.enableBorders}
              onCheckedChange={(v) => setTheme({ enableBorders: v })}
            />
          </OptionRow>
          
          {currentTheme.enableBorders && (
            <>
              <Divider />
              <OptionRow label="Border Thickness" description={`${currentTheme.borderThickness}px`}>
                <Slider
                  value={[currentTheme.borderThickness]}
                  onValueChange={([v]) => setTheme({ borderThickness: v })}
                  min={1}
                  max={4}
                  step={1}
                  className="w-32"
                />
              </OptionRow>
              
              <Divider />
              
              <OptionRow label="Border Opacity" description={`${currentTheme.borderOpacity}%`}>
                <Slider
                  value={[currentTheme.borderOpacity]}
                  onValueChange={([v]) => setTheme({ borderOpacity: v })}
                  min={10}
                  max={100}
                  step={5}
                  className="w-32"
                />
              </OptionRow>
            </>
          )}

          {currentTheme.surface !== 'flat' && (
            <>
              <Divider />
              <OptionRow label="Tool Card Color" description="Custom background for tool cards">
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={currentTheme.toolCardColor || currentTheme.cardBackground}
                    onChange={(e) => setTheme({ toolCardColor: e.target.value })}
                    className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent"
                  />
                  <input
                    type="text"
                    value={currentTheme.toolCardColor || ''}
                    onChange={(e) => {
                      if (/^#[0-9A-Fa-f]{6}$/.test(e.target.value)) {
                        setTheme({ toolCardColor: e.target.value });
                      }
                    }}
                    className="w-24 px-2 py-1.5 text-xs font-mono bg-muted border border-border rounded-md"
                    placeholder="Default"
                  />
                  {currentTheme.toolCardColor && (
                    <button
                      onClick={() => setTheme({ toolCardColor: '' })}
                      className="p-1 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                      title="Reset to default"
                    >
                      <RotateCcw className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </OptionRow>
            </>
          )}
        </Card>
      </section>
      <section>
        <SectionHeader icon={currentTheme.mode === 'dark' ? Moon : Sun} title="Color Mode & Background" />
        <Card>
          <div className="flex gap-2 mb-4">
            {[
              { id: 'dark' as const, label: 'Dark', icon: <Moon className="w-4 h-4" /> },
              { id: 'light' as const, label: 'Light', icon: <Sun className="w-4 h-4" /> },
              { id: 'system' as const, label: 'System', icon: <Monitor className="w-4 h-4" /> },
            ].map((mode) => (
              <button
                key={mode.id}
                onClick={() => setTheme({ mode: mode.id })}
                className={cn(
                  'flex-1 flex items-center justify-center gap-2 p-3 rounded-lg border transition-all',
                  currentTheme.mode === mode.id
                    ? 'border-primary bg-primary/5 text-foreground'
                    : 'border-border hover:border-muted-foreground/30 text-muted-foreground'
                )}
              >
                {mode.icon}
                <span className="text-sm font-medium">{mode.label}</span>
              </button>
            ))}
          </div>
          
          <Divider />
          
          <OptionRow label="Primary Background" description="Main application background color">
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={currentTheme.primaryBackground}
                onChange={(e) => setTheme({ primaryBackground: e.target.value })}
                className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent"
              />
              <input
                type="text"
                value={currentTheme.primaryBackground}
                onChange={(e) => {
                  if (/^#[0-9A-Fa-f]{6}$/.test(e.target.value)) {
                    setTheme({ primaryBackground: e.target.value });
                  }
                }}
                className="w-24 px-2 py-1.5 text-xs font-mono bg-muted border border-border rounded-md"
                placeholder="#000000"
              />
            </div>
          </OptionRow>
          
          <Divider />
          
          <OptionRow label="Card Background" description="Background for cards and panels">
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={currentTheme.cardBackground}
                onChange={(e) => setTheme({ cardBackground: e.target.value })}
                className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent"
              />
              <input
                type="text"
                value={currentTheme.cardBackground}
                onChange={(e) => {
                  if (/^#[0-9A-Fa-f]{6}$/.test(e.target.value)) {
                    setTheme({ cardBackground: e.target.value });
                  }
                }}
                className="w-24 px-2 py-1.5 text-xs font-mono bg-muted border border-border rounded-md"
                placeholder="#000000"
              />
            </div>
          </OptionRow>
          
          <Divider />
          
          <OptionRow label="Color Temperature" description="Subtle color tint">
            <SegmentedControl
              options={[
                { id: 'warm' as const, label: 'Warm' },
                { id: 'neutral' as const, label: 'Neutral' },
                { id: 'cool' as const, label: 'Cool' },
              ]}
              value={currentTheme.colorTemperature}
              onChange={(v) => setTheme({ colorTemperature: v })}
            />
          </OptionRow>
          
          <Divider />
          
          {/* Background Presets */}
          <div className="pt-2">
            <p className="text-xs text-muted-foreground mb-3">Quick Presets</p>
            <div className="flex flex-wrap gap-2">
              {[
                { name: 'Midnight', bg: '#0f1419', card: '#1a1f26' },
                { name: 'Charcoal', bg: '#1e1e1e', card: '#2d2d2d' },
                { name: 'Ocean', bg: '#0d1520', card: '#152030' },
                { name: 'Forest', bg: '#0f1a14', card: '#162419' },
                { name: 'Slate', bg: '#1e222a', card: '#282d37' },
                { name: 'Pure Dark', bg: '#000000', card: '#111111' },
                { name: 'Snow', bg: '#fafafa', card: '#ffffff' },
                { name: 'Cream', bg: '#f5f5f0', card: '#ffffff' },
              ].map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => setTheme({ primaryBackground: preset.bg, cardBackground: preset.card })}
                  className={cn(
                    'flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all',
                    currentTheme.primaryBackground === preset.bg
                      ? 'border-primary bg-primary/10'
                      : 'border-border hover:border-muted-foreground/30'
                  )}
                >
                  <div 
                    className="w-4 h-4 rounded border border-border/50 flex items-center justify-center"
                    style={{ backgroundColor: preset.bg }}
                  >
                    <div 
                      className="w-2 h-2 rounded-sm"
                      style={{ backgroundColor: preset.card }}
                    />
                  </div>
                  {preset.name}
                </button>
              ))}
            </div>
          </div>
        </Card>
      </section>

      {/* Typography */}
      <section>
        <SectionHeader icon={Type} title="Typography" />
        <Card>
          <OptionRow label="Font Family" description="Primary interface font">
            <select 
              value={currentTheme.font}
              onChange={(e) => setTheme({ font: e.target.value })}
              className="px-3 py-1.5 rounded-lg bg-muted border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              {fontOptions.map((f) => (
                <option key={f.value} value={f.value}>{f.label}</option>
              ))}
            </select>
          </OptionRow>
          
          <Divider />
          
          <OptionRow label="Font Size" description="Base font size scaling">
            <SegmentedControl
              options={[
                { id: 'small' as const, label: 'Small' },
                { id: 'default' as const, label: 'Default' },
                { id: 'large' as const, label: 'Large' },
              ]}
              value={currentTheme.fontSize}
              onChange={(v) => setTheme({ fontSize: v })}
            />
          </OptionRow>
          
          <Divider />
          
          <OptionRow label="Font Weight" description="Default text weight">
            <SegmentedControl
              options={[
                { id: 'light' as const, label: 'Light' },
                { id: 'regular' as const, label: 'Regular' },
                { id: 'medium' as const, label: 'Medium' },
                { id: 'bold' as const, label: 'Bold' },
              ]}
              value={currentTheme.fontWeight}
              onChange={(v) => setTheme({ fontWeight: v })}
            />
          </OptionRow>
          
          <Divider />
          
          <OptionRow label="Monospace Font" description="For shortcuts and code">
            <select 
              value={currentTheme.monoFont}
              onChange={(e) => setTheme({ monoFont: e.target.value })}
              className="px-3 py-1.5 rounded-lg bg-muted border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              {monoFontOptions.map((f) => (
                <option key={f.value} value={f.value}>{f.label}</option>
              ))}
            </select>
          </OptionRow>
        </Card>
      </section>

      {/* Animation & Motion */}
      <section>
        <SectionHeader icon={Zap} title="Animation & Motion" />
        <Card>
          <OptionRow label="Enable Animations" description="UI transitions and effects">
            <Switch 
              checked={currentTheme.enableAnimations}
              onCheckedChange={(v) => setTheme({ enableAnimations: v })}
            />
          </OptionRow>
          
          {currentTheme.enableAnimations && (
            <>
              <Divider />
              <OptionRow label="Animation Speed" description="Transition duration">
                <SegmentedControl
                  options={[
                    { id: 'instant' as const, label: 'Instant' },
                    { id: 'fast' as const, label: 'Fast' },
                    { id: 'normal' as const, label: 'Normal' },
                  ]}
                  value={currentTheme.animationSpeed}
                  onChange={(v) => setTheme({ animationSpeed: v })}
                />
              </OptionRow>
            </>
          )}
          
          <Divider />
          
          <OptionRow label="Reduce Motion" description="Accessibility: minimize movement">
            <Switch 
              checked={currentTheme.reduceMotion}
              onCheckedChange={(v) => setTheme({ reduceMotion: v })}
            />
          </OptionRow>
        </Card>
      </section>

      {/* Transparency & Blur */}
      <section>
        <SectionHeader icon={Eye} title="Transparency & Blur" />
        <Card>
          <OptionRow label="Enable Transparency" description="Semi-transparent surfaces">
            <Switch 
              checked={currentTheme.enableTransparency}
              onCheckedChange={(v) => setTheme({ enableTransparency: v })}
            />
          </OptionRow>
          
          {currentTheme.enableTransparency && (
            <>
              <Divider />
              <OptionRow label="Blur Strength" description={`${currentTheme.blurStrength}px`}>
                <Slider
                  value={[currentTheme.blurStrength]}
                  onValueChange={([v]) => setTheme({ blurStrength: v })}
                  min={0}
                  max={24}
                  step={2}
                  className="w-32"
                />
              </OptionRow>
              
              <Divider />
              
              <OptionRow label="Opacity" description={`${currentTheme.opacity}%`}>
                <Slider
                  value={[currentTheme.opacity]}
                  onValueChange={([v]) => setTheme({ opacity: v })}
                  min={50}
                  max={100}
                  step={5}
                  className="w-32"
                />
              </OptionRow>
            </>
          )}
          
          <Divider />
          
          <OptionRow label="Respect Compositor" description="Wayland/compositor limitations">
            <Switch 
              checked={currentTheme.respectCompositor}
              onCheckedChange={(v) => setTheme({ respectCompositor: v })}
            />
          </OptionRow>
        </Card>
      </section>

      {/* Live Preview */}
      <section>
        <SectionHeader icon={Sparkles} title="Live Preview" />
        <LivePreview theme={currentTheme} />
      </section>

      {/* Saved Profiles */}
      {savedProfiles.length > 0 && (
        <section>
          <SectionHeader icon={Save} title="Saved Profiles" />
          <Card>
            <div className="flex flex-wrap gap-2">
              {savedProfiles.map((profile) => (
                <div key={profile.id} className="flex items-center gap-1 bg-muted rounded-lg pl-3 pr-1 py-1">
                  <button
                    onClick={() => loadProfile(profile.id)}
                    className="text-sm text-foreground hover:text-primary transition-colors"
                  >
                    {profile.name}
                  </button>
                  <button
                    onClick={() => deleteProfile(profile.id)}
                    className="p-1 text-muted-foreground hover:text-destructive transition-colors"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </Card>
        </section>
      )}

      {/* Footer Controls */}
      <section className="pt-4 border-t border-border">
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={resetToPreset}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Reset to Preset
          </button>
          
          <button
            onClick={resetAll}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Reset All
          </button>
          
          <div className="flex-1" />
          
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium border border-border rounded-lg hover:bg-muted transition-colors"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
          
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium border border-border rounded-lg hover:bg-muted transition-colors"
          >
            <Upload className="w-4 h-4" />
            Import
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleImport}
            className="hidden"
          />
          
          {showProfileInput ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                placeholder="Profile name"
                className="px-3 py-2 text-sm bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                onKeyDown={(e) => e.key === 'Enter' && handleSaveProfile()}
              />
              <button
                onClick={handleSaveProfile}
                className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              >
                Save
              </button>
              <button
                onClick={() => setShowProfileInput(false)}
                className="px-3 py-2 text-sm text-muted-foreground hover:text-foreground"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowProfileInput(true)}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
            >
              <Save className="w-4 h-4" />
              Save as Profile
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
