import { Search, Settings, Minus, Square, X, Maximize2, Bell, Palette, Puzzle, Keyboard } from 'lucide-react';
import { useAppStore } from '@/stores/appStore';
import { NotificationPanel } from '@/components/shared/NotificationPanel';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';
import { getCurrentWindow } from '@tauri-apps/api/window';

export function TopBar() {
  const { searchQuery, setSearchQuery, activePage, setActivePage, currentTheme } = useAppStore();
  const [isMaximized, setIsMaximized] = useState(false);
  
  const appWindow = getCurrentWindow();

  const handleMinimize = async () => {
    try {
      await appWindow.minimize();
    } catch (e) {
      console.error(e);
    }
  };

  const handleMaximize = async () => {
    try {
      const maximized = await appWindow.isMaximized();
      if (maximized) {
        await appWindow.unmaximize();
      } else {
        await appWindow.maximize();
      }
      setIsMaximized(!maximized);
    } catch (e) {
      console.error(e);
    }
  };

  const handleClose = async () => {
    try {
      await appWindow.close();
    } catch (e) {
      console.error(e);
    }
  };


  const wc = currentTheme.windowControls ?? {
    enabled: true,
    layout: 'right',
    style: 'macos',
    showClose: true,
    showMinimize: true,
    showMaximize: true,
  };
  
  const tb = currentTheme.topBar ?? {
    showPageTitle: true,
    showSearch: true,
    searchPosition: 'center',
    showNotifications: true,
    showSettingsButton: true,
    showAppearanceButton: true,
    showPluginsButton: false,
    showShortcutsButton: false,
    quickLinksPosition: 'right',
    height: 'default',
    showDivider: true,
    backdropBlur: true,
  };

  // Monitor window maximize state
  useEffect(() => {
    let unlisten: (() => void) | undefined;

    const setupListener = async () => {
      // Check initial state
      const maximized = await appWindow.isMaximized();
      setIsMaximized(maximized);

      // Listen for changes
      unlisten = await appWindow.onResized(async () => {
        const maximized = await appWindow.isMaximized();
        setIsMaximized(maximized);
      });
    };

    setupListener();

    return () => {
      if (unlisten) unlisten();
    };
  }, []);

  const heightClass = tb.height === 'compact' ? 'h-10' : tb.height === 'tall' ? 'h-16' : 'h-14';

  const getPageTitle = () => {
    const titles: Record<string, string> = {
      dashboard: 'Dashboard',
      launcher: 'App Launcher',
      'window-manager': 'Window Manager',
      'color-picker': 'Color Picker',
      ocr: 'Text Extractor',
      'image-resizer': 'Image Resizer',
      'video-mute': 'Video Mute',
      awake: 'Awake',
      'always-on-top': 'Always on Top',
      shortcuts: 'Keyboard Shortcuts',
      themes: 'Appearance',
      plugins: 'Plugins',
      settings: 'General Settings',
      'clipboard-history': 'Clipboard History',
      'emoji-picker': 'Emoji & Symbols',
      'screenshot-tool': 'Screenshot Tool',
    };
    return titles[activePage] || 'WayToys';
  };

  // const handleMinimize = async () => {
  //   try {
  //     await appWindow.minimize();
  //   } catch (error) {
  //     console.error('[WayToys] Failed to minimize:', error);
  //   }
  // };

  // const handleMaximize = async () => {
  //   try {
  //     await appWindow.toggleMaximize();
  //   } catch (error) {
  //     console.error('[WayToys] Failed to maximize:', error);
  //   }
  // };

  // const handleClose = async () => {
  //   try {
  //     await appWindow.close();
  //   } catch (error) {
  //     console.error('[WayToys] Failed to close:', error);
  //   }
  // };

  const renderWindowControls = () => {
    if (!wc.enabled) return null;

    const buttons = [];

    if (wc.style === 'macos') {
      if (wc.showClose) buttons.push(
        <button 
          key="close" 
          onClick={handleClose} 
          className="w-3 h-3 rounded-full bg-[#ff5f57] hover:bg-[#ff5f57]/80 transition-all group relative" 
          title="Close"
          aria-label="Close window"
        >
          <X className="w-2 h-2 text-[#4d0000] absolute inset-0 m-auto opacity-0 group-hover:opacity-100 transition-opacity" />
        </button>
      );
      if (wc.showMinimize) buttons.push(
        <button 
          key="min" 
          onClick={handleMinimize} 
          className="w-3 h-3 rounded-full bg-[#febc2e] hover:bg-[#febc2e]/80 transition-all group relative" 
          title="Minimize"
          aria-label="Minimize window"
        >
          <Minus className="w-2 h-2 text-[#4d3200] absolute inset-0 m-auto opacity-0 group-hover:opacity-100 transition-opacity" />
        </button>
      );
      if (wc.showMaximize) buttons.push(
        <button 
          key="max" 
          onClick={handleMaximize} 
          className="w-3 h-3 rounded-full bg-[#28c840] hover:bg-[#28c840]/80 transition-all group relative" 
          title={isMaximized ? "Restore" : "Maximize"}
          aria-label={isMaximized ? "Restore window" : "Maximize window"}
        >
          <Maximize2 className="w-2 h-2 text-[#003d00] absolute inset-0 m-auto opacity-0 group-hover:opacity-100 transition-opacity" />
        </button>
      );
    } else if (wc.style === 'windows') {
      if (wc.showMinimize) buttons.push(
        <button 
          key="min" 
          onClick={handleMinimize} 
          className="p-1.5 hover:bg-muted rounded transition-colors" 
          title="Minimize"
          aria-label="Minimize window"
        >
          <Minus className="w-3.5 h-3.5 text-muted-foreground" />
        </button>
      );
      if (wc.showMaximize) buttons.push(
        <button 
          key="max" 
          onClick={handleMaximize} 
          className="p-1.5 hover:bg-muted rounded transition-colors" 
          title={isMaximized ? "Restore" : "Maximize"}
          aria-label={isMaximized ? "Restore window" : "Maximize window"}
        >
          {isMaximized ? (
            <svg className="w-3.5 h-3.5 text-muted-foreground" viewBox="0 0 12 12" fill="none" stroke="currentColor">
              <rect x="2.5" y="4.5" width="7" height="5" strokeWidth="1" />
              <path d="M4.5 4.5V2.5H9.5V7.5H7.5" strokeWidth="1" />
            </svg>
          ) : (
            <Square className="w-3.5 h-3.5 text-muted-foreground" />
          )}
        </button>
      );
      if (wc.showClose) buttons.push(
        <button 
          key="close" 
          onClick={handleClose} 
          className="p-1.5 hover:bg-destructive hover:text-destructive-foreground rounded transition-colors" 
          title="Close"
          aria-label="Close window"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      );
    } else if (wc.style === 'gnome') {
      if (wc.showMinimize) buttons.push(
        <button 
          key="min" 
          onClick={handleMinimize} 
          className="p-1 hover:bg-muted rounded-full transition-colors" 
          title="Minimize"
          aria-label="Minimize window"
        >
          <Minus className="w-4 h-4 text-muted-foreground" />
        </button>
      );
      if (wc.showMaximize) buttons.push(
        <button 
          key="max" 
          onClick={handleMaximize} 
          className="p-1 hover:bg-muted rounded-full transition-colors" 
          title={isMaximized ? "Restore" : "Maximize"}
          aria-label={isMaximized ? "Restore window" : "Maximize window"}
        >
          {isMaximized ? (
            <svg className="w-4 h-4 text-muted-foreground" viewBox="0 0 16 16" fill="none" stroke="currentColor">
              <rect x="3" y="5" width="9" height="8" strokeWidth="1.5" />
              <path d="M5 5V3h8v8h-2" strokeWidth="1.5" />
            </svg>
          ) : (
            <Maximize2 className="w-4 h-4 text-muted-foreground" />
          )}
        </button>
      );
      if (wc.showClose) buttons.push(
        <button 
          key="close" 
          onClick={handleClose} 
          className="p-1 hover:bg-destructive/20 rounded-full transition-colors" 
          title="Close"
          aria-label="Close window"
        >
          <X className="w-4 h-4 text-muted-foreground hover:text-destructive" />
        </button>
      );
    } else {
      // Default style (non-hyprland)
      if (wc.style === 'hyprland') return null;
      
      if (wc.showMinimize) buttons.push(
        <button 
          key="min" 
          onClick={handleMinimize} 
          className="p-1 hover:bg-muted rounded transition-colors" 
          title="Minimize"
          aria-label="Minimize window"
        >
          <Minus className="w-4 h-4 text-muted-foreground" />
        </button>
      );
      if (wc.showMaximize) buttons.push(
        <button 
          key="max" 
          onClick={handleMaximize} 
          className="p-1 hover:bg-muted rounded transition-colors" 
          title={isMaximized ? "Restore" : "Maximize"}
          aria-label={isMaximized ? "Restore window" : "Maximize window"}
        >
          <Square className="w-4 h-4 text-muted-foreground" />
        </button>
      );
      if (wc.showClose) buttons.push(
        <button 
          key="close" 
          onClick={handleClose} 
          className="p-1 hover:bg-destructive/20 rounded transition-colors" 
          title="Close"
          aria-label="Close window"
        >
          <X className="w-4 h-4 text-muted-foreground hover:text-destructive" />
        </button>
      );
    }

    return <div className={cn('flex items-center gap-1.5', wc.style === 'macos' && 'gap-2')}>{buttons}</div>;
  };

  const openPalette = () => {
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
  };

  const renderSearch = () => {
    if (!tb.showSearch) return null;
    return (
      <button
        onClick={openPalette}
        className={cn(
          "flex items-center gap-2 pl-3 pr-3 py-2 text-sm rounded-lg bg-muted/50 border border-border text-muted-foreground hover:text-foreground hover:border-primary/30 focus:outline-none transition-all cursor-pointer",
          tb.searchPosition === 'center' ? 'w-80' : 'w-64'
        )}
      >
        <Search className="w-4 h-4" />
        <span className="flex-1 text-left">Search tools...</span>
        <kbd className="shortcut-key text-[10px]">⌘K</kbd>
      </button>
    );
  };

  const renderQuickLinks = () => {
    const links = [];
    if (tb.showAppearanceButton) {
      links.push(
        <button
          key="appearance"
          onClick={() => setActivePage('themes')}
          className={cn("p-2 rounded-lg hover:bg-muted transition-colors", activePage === 'themes' && 'bg-muted text-primary')}
          title="Appearance"
          aria-label="Appearance settings"
        >
          <Palette className="w-4 h-4 text-muted-foreground" />
        </button>
      );
    }
    if (tb.showPluginsButton) {
      links.push(
        <button
          key="plugins"
          onClick={() => setActivePage('plugins')}
          className={cn("p-2 rounded-lg hover:bg-muted transition-colors", activePage === 'plugins' && 'bg-muted text-primary')}
          title="Plugins"
          aria-label="Plugins"
        >
          <Puzzle className="w-4 h-4 text-muted-foreground" />
        </button>
      );
    }
    if (tb.showShortcutsButton) {
      links.push(
        <button
          key="shortcuts"
          onClick={() => setActivePage('shortcuts')}
          className={cn("p-2 rounded-lg hover:bg-muted transition-colors", activePage === 'shortcuts' && 'bg-muted text-primary')}
          title="Shortcuts"
          aria-label="Keyboard shortcuts"
        >
          <Keyboard className="w-4 h-4 text-muted-foreground" />
        </button>
      );
    }
    if (links.length === 0) return null;
    return <div className="flex items-center gap-1">{links}</div>;
  };

  return (
    <header
      className={cn(
        heightClass,
        'flex items-center justify-between px-6',
        tb.showDivider && 'border-b border-border',
        tb.backdropBlur ? 'bg-card/50 backdrop-blur-sm' : 'bg-card'
      )}
      data-tauri-drag-region
    >
      {/* Left zone */}
      <div className="flex items-center gap-4 min-w-0" data-tauri-drag-region>
        {wc.layout === 'left' && renderWindowControls()}
        {tb.quickLinksPosition === 'left' && renderQuickLinks()}
        {tb.showPageTitle && (
          <h2 className="text-lg font-semibold text-foreground truncate" data-tauri-drag-region>
            {getPageTitle()}
          </h2>
        )}
        {tb.searchPosition === 'left' && renderSearch()}
      </div>

      {/* Center zone */}
      {tb.searchPosition === 'center' && (
        <div className="flex-1 flex justify-center" data-tauri-drag-region>
          {renderSearch()}
        </div>
      )}

      {/* Right zone */}
      <div className="flex items-center gap-3">
        {tb.searchPosition === 'right' && renderSearch()}

        {tb.quickLinksPosition === 'right' && renderQuickLinks()}

        {tb.showNotifications && <NotificationPanel />}

        {tb.showSettingsButton && (
          <button
            onClick={() => setActivePage('settings')}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
            aria-label="Settings"
          >
            <Settings className="w-5 h-5 text-muted-foreground" />
          </button>
        )}

        {wc.layout === 'right' && renderWindowControls()}
      </div>
    </header>
  );
}
