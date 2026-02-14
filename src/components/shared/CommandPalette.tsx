import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useAppStore } from '@/stores/appStore';
import { cn } from '@/lib/utils';
import {
  Rocket, Layout, Pipette, ScanText, ImageDown, Video, Coffee, Pin, Terminal,
  ClipboardPaste, LayoutGrid, Ruler, HelpCircle, ZoomIn, Eye, FileEdit, Lock,
  Keyboard, Mouse, Languages, FileCode, Variable, Database, Search, Settings,
  Palette, Puzzle, Camera, Smile, Clipboard, ArrowRight, Hash, LucideIcon
} from 'lucide-react';

const iconMap: Record<string, LucideIcon> = {
  Rocket, Layout, Pipette, ScanText, ImageDown, Video, Coffee, Pin, Terminal,
  ClipboardPaste, LayoutGrid, Ruler, HelpCircle, ZoomIn, Eye, FileEdit, Lock,
  Keyboard, Mouse, Languages, FileCode, Variable, Database, Camera, Smile, Clipboard,
};

type PaletteMode = 'search' | 'tools' | 'pages' | 'settings';

interface PaletteItem {
  id: string;
  label: string;
  description?: string;
  icon?: LucideIcon;
  action: () => void;
  category?: string;
  shortcut?: string;
}

function fuzzyMatch(query: string, text: string): boolean {
  const q = query.toLowerCase();
  const t = text.toLowerCase();
  if (t.includes(q)) return true;
  let qi = 0;
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) qi++;
  }
  return qi === q.length;
}

function fuzzyScore(query: string, text: string): number {
  const q = query.toLowerCase();
  const t = text.toLowerCase();
  if (t === q) return 100;
  if (t.startsWith(q)) return 90;
  if (t.includes(q)) return 80;
  let qi = 0;
  let consecutive = 0;
  let maxConsecutive = 0;
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) {
      qi++;
      consecutive++;
      maxConsecutive = Math.max(maxConsecutive, consecutive);
    } else {
      consecutive = 0;
    }
  }
  return qi === q.length ? 50 + maxConsecutive * 5 : 0;
}

export function CommandPalette() {
  const { tools, setActivePage, currentTheme, setTheme } = useAppStore();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const popupRadius = currentTheme.popupCornerRadius ?? 12;
  const cpConfig = currentTheme.commandPalette ?? { position: 'top', backdropBlur: true, blurAmount: 2, width: 'default' };
  const posClass = cpConfig.position === 'center' ? 'items-center' : cpConfig.position === 'bottom' ? 'items-end pb-[15vh]' : 'items-start pt-[15vh]';
  const widthClass = cpConfig.width === 'narrow' ? 'max-w-md' : cpConfig.width === 'wide' ? 'max-w-2xl' : 'max-w-xl';

  // Determine mode from prefix
  const mode: PaletteMode = useMemo(() => {
    if (query.startsWith('>')) return 'tools';
    if (query.startsWith('@')) return 'pages';
    if (query.startsWith('#')) return 'settings';
    return 'search';
  }, [query]);

  const cleanQuery = useMemo(() => {
    if (mode !== 'search') return query.slice(1).trim();
    return query.trim();
  }, [query, mode]);

  const pages: PaletteItem[] = useMemo(() => [
    { id: 'dashboard', label: 'Dashboard', icon: Layout, action: () => { setActivePage('dashboard'); setOpen(false); }, category: 'Pages' },
    { id: 'themes', label: 'Appearance', icon: Palette, action: () => { setActivePage('themes'); setOpen(false); }, category: 'Pages' },
    { id: 'shortcuts', label: 'Keyboard Shortcuts', icon: Keyboard, action: () => { setActivePage('shortcuts'); setOpen(false); }, category: 'Pages' },
    { id: 'plugins', label: 'Plugins', icon: Puzzle, action: () => { setActivePage('plugins'); setOpen(false); }, category: 'Pages' },
    { id: 'settings', label: 'General Settings', icon: Settings, action: () => { setActivePage('settings'); setOpen(false); }, category: 'Pages' },
  ], [setActivePage]);

  const settingsItems: PaletteItem[] = useMemo(() => [
    { id: 'set-dark', label: 'Dark Mode', description: 'Switch to dark theme', icon: Settings, action: () => { setTheme({ mode: 'dark' }); setOpen(false); }, category: 'Settings' },
    { id: 'set-light', label: 'Light Mode', description: 'Switch to light theme', icon: Settings, action: () => { setTheme({ mode: 'light' }); setOpen(false); }, category: 'Settings' },
    { id: 'set-system', label: 'System Mode', description: 'Follow system theme', icon: Settings, action: () => { setTheme({ mode: 'system' }); setOpen(false); }, category: 'Settings' },
    { id: 'toggle-flat', label: 'Toggle Flat Style', description: 'Switch flat/glass surface', icon: Settings, action: () => { setTheme({ surface: currentTheme.surface === 'flat' ? 'glass' : 'flat' }); setOpen(false); }, category: 'Settings' },
    { id: 'go-appearance', label: 'Open Appearance', description: 'Go to theme settings', icon: Palette, action: () => { setActivePage('themes'); setOpen(false); }, category: 'Settings' },
  ], [setTheme, currentTheme.surface, setActivePage]);

  const toolItems: PaletteItem[] = useMemo(() =>
    tools.map(tool => ({
      id: tool.id,
      label: tool.name,
      description: tool.description,
      icon: iconMap[tool.icon] || Rocket,
      shortcut: tool.shortcut,
      category: tool.category,
      action: () => { setActivePage(tool.id); setOpen(false); },
    })),
  [tools, setActivePage]);

  const allItems: PaletteItem[] = useMemo(() => {
    let pool: PaletteItem[];
    if (mode === 'tools') pool = toolItems;
    else if (mode === 'pages') pool = pages;
    else if (mode === 'settings') pool = settingsItems;
    else pool = [...toolItems, ...pages];

    if (!cleanQuery) return pool;
    return pool
      .filter(item => fuzzyMatch(cleanQuery, item.label) || (item.description && fuzzyMatch(cleanQuery, item.description)))
      .sort((a, b) => fuzzyScore(cleanQuery, b.label) - fuzzyScore(cleanQuery, a.label));
  }, [mode, cleanQuery, toolItems, pages, settingsItems]);

  // Reset selection on query change
  useEffect(() => { setSelectedIndex(0); }, [query]);

  // Keyboard shortcut to open
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen(prev => !prev);
      }
      if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open]);

  // Focus input when open
  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  // Scroll selected into view
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const el = list.children[selectedIndex] as HTMLElement;
    if (el) el.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(i => Math.min(i + 1, allItems.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(i => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      allItems[selectedIndex]?.action();
    }
  }, [allItems, selectedIndex]);

  const modeHints = [
    { prefix: '>', label: 'Tools', icon: Rocket },
    { prefix: '@', label: 'Pages', icon: Layout },
    { prefix: '#', label: 'Settings', icon: Hash },
  ];

  if (!open) return null;

  return (
    <div className={cn("fixed inset-0 z-[100] flex justify-center", posClass)} onClick={() => setOpen(false)}>
      <div className="absolute inset-0 bg-black/40" style={cpConfig.backdropBlur ? { backdropFilter: `blur(${cpConfig.blurAmount}px)` } : undefined} />
      <div
        className={cn("relative w-full bg-popover border border-border shadow-2xl overflow-hidden animate-scale-in", widthClass)}
        style={{ borderRadius: `${popupRadius}px` }}
        onClick={e => e.stopPropagation()}
      >
        {/* Input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
          <Search className="w-5 h-5 text-muted-foreground shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search tools, pages, settings..."
            className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground text-sm outline-none"
          />
          <kbd className="shortcut-key text-[10px] shrink-0">ESC</kbd>
        </div>

        {/* Mode hints */}
        {!query && (
          <div className="px-4 py-2 border-b border-border flex gap-3">
            {modeHints.map(h => {
              const Icon = h.icon;
              return (
                <button
                  key={h.prefix}
                  onClick={() => setQuery(h.prefix)}
                  className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  <span className="shortcut-key text-[10px] px-1.5">{h.prefix}</span>
                  <span>{h.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Results */}
        <div ref={listRef} className="max-h-80 overflow-y-auto py-1">
          {allItems.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground">
              No results found
            </div>
          ) : (
            allItems.map((item, i) => {
              const Icon = item.icon || Rocket;
              return (
                <button
                  key={item.id}
                  onClick={item.action}
                  onMouseEnter={() => setSelectedIndex(i)}
                  className={cn(
                    'w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors',
                    i === selectedIndex ? 'bg-primary/10 text-foreground' : 'text-muted-foreground hover:bg-muted/50'
                  )}
                >
                  <Icon className={cn('w-4 h-4 shrink-0', i === selectedIndex && 'text-primary')} />
                  <div className="flex-1 min-w-0">
                    <span className="text-sm font-medium text-foreground">{item.label}</span>
                    {item.description && (
                      <span className="text-xs text-muted-foreground ml-2 truncate">{item.description}</span>
                    )}
                  </div>
                  {item.shortcut && (
                    <div className="flex items-center gap-1 shrink-0">
                      {item.shortcut.split(' + ').slice(0, 3).map((k, ki) => (
                        <kbd key={ki} className="shortcut-key text-[10px] px-1.5">{k}</kbd>
                      ))}
                    </div>
                  )}
                  {i === selectedIndex && <ArrowRight className="w-3 h-3 text-primary shrink-0" />}
                </button>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 border-t border-border flex items-center justify-between text-[10px] text-muted-foreground">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1"><kbd className="shortcut-key text-[10px]">↑↓</kbd> navigate</span>
            <span className="flex items-center gap-1"><kbd className="shortcut-key text-[10px]">⏎</kbd> open</span>
            <span className="flex items-center gap-1"><kbd className="shortcut-key text-[10px]">esc</kbd> close</span>
          </div>
          <span>{allItems.length} result{allItems.length !== 1 ? 's' : ''}</span>
        </div>
      </div>
    </div>
  );
}

// Hook to open palette from outside
export function useCommandPalette() {
  const openPalette = useCallback(() => {
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }));
  }, []);
  return { openPalette };
}
