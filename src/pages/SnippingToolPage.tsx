import { useState } from 'react';
import { 
  Camera, Square, Monitor, Clock, Crop, 
  Copy, Save, FolderOpen, Pencil, Undo2, Redo2, 
  Type, Highlighter, Minus, ArrowUpRight, Eraser,
  X, Settings, Maximize2, Globe
} from 'lucide-react';
import { useAppStore } from '@/stores/appStore';
import { cn } from '@/lib/utils';

type CaptureMode = 'region' | 'window' | 'fullscreen' | 'monitor';
type ToolType = 'select' | 'rectangle' | 'arrow' | 'pen' | 'highlighter' | 'text' | 'eraser';
type Lang = 'en' | 'fr' | 'ar';

const translations: Record<Lang, Record<string, string>> = {
  en: {
    title: 'Snipping Tool',
    region: 'Region',
    window: 'Window',
    fullscreen: 'Full Screen',
    monitor: 'Monitor',
    selectArea: 'Select area',
    captureWindow: 'Capture window',
    entireScreen: 'Entire screen',
    activeMonitor: 'Active monitor',
    delay: 'Delay:',
    noDelay: 'No delay',
    captureNow: 'Capture Now',
    captureIn: 'Capture in',
    orPress: 'or press',
    rectangle: 'Rectangle',
    arrow: 'Arrow',
    pen: 'Pen',
    highlight: 'Highlight',
    text: 'Text',
    eraser: 'Eraser',
    undo: 'Undo',
    redo: 'Redo',
    copyClipboard: 'Copy to clipboard',
    save: 'Save',
    openFolder: 'Open folder',
    newCapture: 'New Capture',
    mode: 'Mode',
    tool: 'Tool',
    settings: 'Settings',
    minimize: 'Minimize',
    maximize: 'Maximize',
    close: 'Close',
    saveLocation: 'Save location',
    format: 'Format',
    copyToClipboard: 'Copy to clipboard',
    showNotification: 'Show notification',
    includeCursor: 'Include cursor',
    clickToAddText: 'Click to add text',
    dragRectangle: 'Drag to draw rectangle',
    dragArrow: 'Drag to draw arrow',
    drawFreehand: 'Draw freehand',
    dragHighlight: 'Drag to highlight',
    clickErase: 'Click to erase',
    selectTool: 'Select tool',
  },
  fr: {
    title: 'Outil de Capture',
    region: 'Région',
    window: 'Fenêtre',
    fullscreen: 'Plein Écran',
    monitor: 'Moniteur',
    selectArea: 'Sélectionner une zone',
    captureWindow: 'Capturer une fenêtre',
    entireScreen: 'Écran entier',
    activeMonitor: 'Moniteur actif',
    delay: 'Délai :',
    noDelay: 'Sans délai',
    captureNow: 'Capturer Maintenant',
    captureIn: 'Capturer dans',
    orPress: 'ou appuyez sur',
    rectangle: 'Rectangle',
    arrow: 'Flèche',
    pen: 'Stylo',
    highlight: 'Surligneur',
    text: 'Texte',
    eraser: 'Gomme',
    undo: 'Annuler',
    redo: 'Rétablir',
    copyClipboard: 'Copier dans le presse-papiers',
    save: 'Enregistrer',
    openFolder: 'Ouvrir le dossier',
    newCapture: 'Nouvelle Capture',
    mode: 'Mode',
    tool: 'Outil',
    settings: 'Paramètres',
    minimize: 'Réduire',
    maximize: 'Agrandir',
    close: 'Fermer',
    saveLocation: 'Emplacement',
    format: 'Format',
    copyToClipboard: 'Copier dans le presse-papiers',
    showNotification: 'Afficher la notification',
    includeCursor: 'Inclure le curseur',
    clickToAddText: 'Cliquez pour ajouter du texte',
    dragRectangle: 'Faites glisser pour dessiner un rectangle',
    dragArrow: 'Faites glisser pour dessiner une flèche',
    drawFreehand: 'Dessiner à main levée',
    dragHighlight: 'Faites glisser pour surligner',
    clickErase: 'Cliquez pour effacer',
    selectTool: 'Sélectionner l\'outil',
  },
  ar: {
    title: 'أداة القص',
    region: 'منطقة',
    window: 'نافذة',
    fullscreen: 'ملء الشاشة',
    monitor: 'الشاشة',
    selectArea: 'تحديد منطقة',
    captureWindow: 'التقاط نافذة',
    entireScreen: 'الشاشة بالكامل',
    activeMonitor: 'الشاشة النشطة',
    delay: 'تأخير:',
    noDelay: 'بدون تأخير',
    captureNow: 'التقاط الآن',
    captureIn: 'التقاط خلال',
    orPress: 'أو اضغط',
    rectangle: 'مستطيل',
    arrow: 'سهم',
    pen: 'قلم',
    highlight: 'تمييز',
    text: 'نص',
    eraser: 'ممحاة',
    undo: 'تراجع',
    redo: 'إعادة',
    copyClipboard: 'نسخ إلى الحافظة',
    save: 'حفظ',
    openFolder: 'فتح المجلد',
    newCapture: 'التقاط جديد',
    mode: 'الوضع',
    tool: 'الأداة',
    settings: 'الإعدادات',
    minimize: 'تصغير',
    maximize: 'تكبير',
    close: 'إغلاق',
    saveLocation: 'موقع الحفظ',
    format: 'الصيغة',
    copyToClipboard: 'نسخ إلى الحافظة',
    showNotification: 'إظهار الإشعار',
    includeCursor: 'تضمين المؤشر',
    clickToAddText: 'انقر لإضافة نص',
    dragRectangle: 'اسحب لرسم مستطيل',
    dragArrow: 'اسحب لرسم سهم',
    drawFreehand: 'الرسم الحر',
    dragHighlight: 'اسحب للتمييز',
    clickErase: 'انقر للمسح',
    selectTool: 'اختيار الأداة',
  },
};

export default function SnippingToolPage() {
  const { currentTheme } = useAppStore();
  const [captureMode, setCaptureMode] = useState<CaptureMode>('region');
  const [delay, setDelay] = useState(0);
  const [activeTool, setActiveTool] = useState<ToolType>('select');
  const [hasCaptured, setHasCaptured] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [lang, setLang] = useState<Lang>('en');

  const t = translations[lang];
  const isRtl = lang === 'ar';
  const windowRadius = currentTheme.windowCornerRadius ?? 12;
  const popupRadius = currentTheme.popupCornerRadius ?? 12;

  // Sync window controls with main app
  const wc = currentTheme.windowControls ?? {
    enabled: true, layout: 'right', style: 'gnome',
    showClose: true, showMinimize: true, showMaximize: true,
  };

  const captureModes = [
    { id: 'region' as CaptureMode, label: t.region, icon: Crop, description: t.selectArea },
    { id: 'window' as CaptureMode, label: t.window, icon: Square, description: t.captureWindow },
    { id: 'fullscreen' as CaptureMode, label: t.fullscreen, icon: Monitor, description: t.entireScreen },
    { id: 'monitor' as CaptureMode, label: t.monitor, icon: Maximize2, description: t.activeMonitor },
  ];

  const delayOptions = [
    { value: 0, label: t.noDelay },
    { value: 3, label: '3s' },
    { value: 5, label: '5s' },
    { value: 10, label: '10s' },
  ];

  const tools: { id: ToolType; icon: React.ElementType; label: string }[] = [
    { id: 'rectangle', icon: Square, label: t.rectangle },
    { id: 'arrow', icon: ArrowUpRight, label: t.arrow },
    { id: 'pen', icon: Pencil, label: t.pen },
    { id: 'highlighter', icon: Highlighter, label: t.highlight },
    { id: 'text', icon: Type, label: t.text },
    { id: 'eraser', icon: Eraser, label: t.eraser },
  ];

  const handleCapture = () => {
    if (delay > 0) {
      setTimeout(() => setHasCaptured(true), delay * 1000);
    } else {
      setHasCaptured(true);
    }
  };

  const handleNewCapture = () => {
    setHasCaptured(false);
    setActiveTool('select');
  };

  const getToolHint = (tool: ToolType) => {
    const hints: Record<string, string> = {
      text: t.clickToAddText,
      rectangle: t.dragRectangle,
      arrow: t.dragArrow,
      pen: t.drawFreehand,
      highlighter: t.dragHighlight,
      eraser: t.clickErase,
    };
    return hints[tool] || t.selectTool;
  };

  const renderWindowControls = () => {
    if (!wc.enabled) return null;
    const buttons: React.ReactNode[] = [];

    if (wc.style === 'macos') {
      if (wc.showClose) buttons.push(<button key="close" className="w-3 h-3 rounded-full bg-destructive hover:brightness-110 transition-all" title={t.close} />);
      if (wc.showMinimize) buttons.push(<button key="min" className="w-3 h-3 rounded-full bg-warning hover:brightness-110 transition-all" title={t.minimize} />);
      if (wc.showMaximize) buttons.push(<button key="max" className="w-3 h-3 rounded-full bg-success hover:brightness-110 transition-all" title={t.maximize} />);
    } else if (wc.style === 'hyprland') {
      return null;
    } else {
      // gnome, kde, windows
      if (wc.showMinimize) buttons.push(
        <button key="min" className="p-1.5 rounded-md hover:bg-muted transition-colors" title={t.minimize}>
          <Minus className="w-3.5 h-3.5 text-muted-foreground" />
        </button>
      );
      if (wc.showMaximize) buttons.push(
        <button key="max" className="p-1.5 rounded-md hover:bg-muted transition-colors" title={t.maximize}>
          {wc.style === 'gnome' ? <Maximize2 className="w-3.5 h-3.5 text-muted-foreground" /> : <Square className="w-3.5 h-3.5 text-muted-foreground" />}
        </button>
      );
      if (wc.showClose) buttons.push(
        <button key="close" className="p-1.5 rounded-md hover:bg-destructive/20 transition-colors" title={t.close}>
          <X className="w-3.5 h-3.5 text-muted-foreground hover:text-destructive" />
        </button>
      );
    }
    return <div className={cn('flex items-center gap-1.5', wc.style === 'macos' && 'gap-2')}>{buttons}</div>;
  };

  return (
    <div 
      className="h-screen w-full bg-background flex flex-col overflow-hidden"
      style={{ borderRadius: `${windowRadius}px` }}
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      {/* Title Bar */}
      <div className="h-10 flex items-center justify-between px-4 border-b border-border bg-card/80 backdrop-blur-sm shrink-0" data-tauri-drag-region>
        <div className="flex items-center gap-2">
          {wc.layout === 'left' && renderWindowControls()}
          <Camera className="w-4 h-4 text-primary" />
          <span className="text-sm font-semibold text-foreground">{t.title}</span>
        </div>
        <div className="flex items-center gap-1">
          {/* Language switcher */}
          <div className="relative group">
            <button className="p-1.5 rounded-md hover:bg-muted transition-colors" title="Language">
              <Globe className="w-3.5 h-3.5 text-muted-foreground" />
            </button>
            <div className="absolute top-full end-0 mt-1 bg-popover border border-border shadow-lg py-1 hidden group-hover:block z-50" style={{ borderRadius: `${popupRadius}px`, minWidth: '100px' }}>
              {(['en', 'fr', 'ar'] as Lang[]).map(l => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className={cn('w-full px-3 py-1.5 text-xs text-start hover:bg-muted transition-colors', lang === l && 'text-primary font-medium')}
                >
                  {l === 'en' ? 'English' : l === 'fr' ? 'Français' : 'العربية'}
                </button>
              ))}
            </div>
          </div>
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="p-1.5 rounded-md hover:bg-muted transition-colors"
            title={t.settings}
          >
            <Settings className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
          {wc.layout === 'right' && renderWindowControls()}
        </div>
      </div>

      {!hasCaptured ? (
        /* Capture Mode Selection */
        <div className="flex-1 flex flex-col items-center justify-center p-8 gap-8">
          {/* Mode Selection */}
          <div className="flex gap-3">
            {captureModes.map((mode) => {
              const Icon = mode.icon;
              return (
                <button
                  key={mode.id}
                  onClick={() => setCaptureMode(mode.id)}
                  className={cn(
                    'flex flex-col items-center gap-2 p-4 border-2 transition-all',
                    captureMode === mode.id
                      ? 'border-primary bg-primary/5 text-primary'
                      : 'border-border hover:border-muted-foreground/30 text-muted-foreground hover:text-foreground'
                  )}
                  style={{ borderRadius: `${popupRadius}px` }}
                >
                  <Icon className="w-6 h-6" />
                  <span className="text-xs font-medium">{mode.label}</span>
                </button>
              );
            })}
          </div>

          {/* Delay */}
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">{t.delay}</span>
            <div className="flex bg-muted rounded-lg p-1 gap-1">
              {delayOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setDelay(opt.value)}
                  className={cn(
                    'px-3 py-1 text-xs font-medium rounded-md transition-all',
                    delay === opt.value
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Capture Button */}
          <button
            onClick={handleCapture}
            className="px-8 py-3 bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-all shadow-lg"
            style={{ borderRadius: `${popupRadius}px` }}
          >
            <div className="flex items-center gap-2">
              <Camera className="w-5 h-5" />
              {delay > 0 ? `${t.captureIn} ${delay}s` : t.captureNow}
            </div>
          </button>

          {/* Keyboard shortcut hint */}
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>{t.orPress}</span>
            <kbd className="shortcut-key text-[10px]">Super</kbd>
            <span>+</span>
            <kbd className="shortcut-key text-[10px]">Shift</kbd>
            <span>+</span>
            <kbd className="shortcut-key text-[10px]">S</kbd>
          </div>
        </div>
      ) : (
        /* Editor View */
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Toolbar */}
          <div className="h-11 flex items-center justify-between px-3 border-b border-border bg-card/60 shrink-0">
            <div className="flex items-center gap-1">
              {tools.map((tool) => {
                const Icon = tool.icon;
                return (
                  <button
                    key={tool.id}
                    onClick={() => setActiveTool(tool.id)}
                    className={cn(
                      'p-2 rounded-lg transition-colors',
                      activeTool === tool.id
                        ? 'bg-primary/10 text-primary'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                    )}
                    title={tool.label}
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                );
              })}

              <div className="w-px h-6 bg-border mx-1" />

              <button className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors" title={t.undo}>
                <Undo2 className="w-4 h-4" />
              </button>
              <button className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors" title={t.redo}>
                <Redo2 className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-1">
              <button className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors" title={t.copyClipboard}>
                <Copy className="w-4 h-4" />
              </button>
              <button className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors" title={t.save}>
                <Save className="w-4 h-4" />
              </button>
              <button className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors" title={t.openFolder}>
                <FolderOpen className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Canvas Area */}
          <div className="flex-1 flex items-center justify-center bg-muted/30 overflow-auto p-4">
            <div 
              className="relative bg-card border border-border shadow-lg overflow-hidden"
              style={{ 
                width: '640px', 
                height: '400px',
                borderRadius: `${popupRadius}px`,
              }}
            >
              <img
                src="https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=640&h=400&fit=crop"
                alt="Screenshot placeholder"
                className="w-full h-full object-cover"
                draggable={false}
              />
              {/* Active tool overlay hint */}
              {activeTool !== 'select' && (
                <div className="absolute inset-0 bg-black/5 flex items-center justify-center pointer-events-none">
                  <span className="px-3 py-1.5 bg-black/60 text-white text-xs rounded-full backdrop-blur-sm">
                    {getToolHint(activeTool)}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Bottom bar */}
          <div className="h-9 flex items-center justify-between px-4 border-t border-border bg-card/60 text-xs text-muted-foreground shrink-0">
            <span>{t.mode}: {captureMode} • {t.tool}: {activeTool}</span>
            <div className="flex items-center gap-3">
              <button
                onClick={handleNewCapture}
                className="text-primary hover:underline"
              >
                {t.newCapture}
              </button>
              <span>640 × 400</span>
            </div>
          </div>
        </div>
      )}

      {/* Settings Panel (overlay) */}
      {showSettings && (
        <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px] flex items-center justify-center z-50">
          <div 
            className="bg-popover border border-border shadow-2xl p-6 w-80 space-y-4"
            style={{ borderRadius: `${popupRadius}px` }}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-foreground">{t.settings}</h3>
              <button onClick={() => setShowSettings(false)} className="p-1 rounded-md hover:bg-muted">
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">{t.saveLocation}</span>
                <span className="text-foreground text-xs font-mono">~/Pictures/Screenshots</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">{t.format}</span>
                <select className="px-2 py-1 rounded-md bg-muted border-0 text-xs text-foreground">
                  <option>PNG</option>
                  <option>JPG</option>
                  <option>WEBP</option>
                </select>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">{t.copyToClipboard}</span>
                <input type="checkbox" defaultChecked className="accent-primary" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">{t.showNotification}</span>
                <input type="checkbox" defaultChecked className="accent-primary" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">{t.includeCursor}</span>
                <input type="checkbox" className="accent-primary" />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
