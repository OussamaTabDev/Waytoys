import { useState, useEffect, useRef, useCallback } from 'react';
import { X, Search, Pin, Trash2, Clock, Clipboard, Smile, Hash, Star, Copy, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/stores/appStore';

type PopupTab = 'clipboard' | 'emoji' | 'symbols' | 'kaomoji';

interface ClipboardEntry {
  id: string;
  type: 'text' | 'image' | 'link' | 'code';
  preview: string;
  timestamp: string;
  pinned: boolean;
}

const mockClipboard: ClipboardEntry[] = [
  { id: 'cb_1', type: 'text', preview: 'npm install tauri', timestamp: '2 min ago', pinned: true },
  { id: 'cb_2', type: 'link', preview: 'https://docs.waytoys.dev/getting-started', timestamp: '5 min ago', pinned: false },
  { id: 'cb_3', type: 'code', preview: 'const app = createApp({ debug: true });', timestamp: '12 min ago', pinned: false },
  { id: 'cb_4', type: 'text', preview: 'Meeting at 3pm in the main conference room', timestamp: '25 min ago', pinned: false },
  { id: 'cb_5', type: 'text', preview: 'TODO: Fix the border radius on card components', timestamp: '1 hr ago', pinned: true },
  { id: 'cb_6', type: 'code', preview: 'git stash && git pull --rebase && git stash pop', timestamp: '2 hr ago', pinned: false },
  { id: 'cb_7', type: 'link', preview: 'https://github.com/user/waytoys/issues/42', timestamp: '3 hr ago', pinned: false },
];

const emojiCategories = [
  { id: 'recent', label: 'Recent', icon: Clock },
  { id: 'smileys', label: 'Smileys', icon: Smile },
  { id: 'symbols', label: 'Symbols', icon: Hash },
  { id: 'favorites', label: 'Favorites', icon: Star },
];

const emojiData: Record<string, string[]> = {
  recent: ['🔥', '👍', '❤️', '😂', '🎉', '✨', '🚀', '💯', '👀', '🤔'],
  smileys: ['😀', '😃', '😄', '😁', '😅', '😂', '🤣', '😊', '😇', '🙂', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🤩', '🥳', '😏', '😒', '😞', '😔', '😟', '😕', '🙁', '😣', '😖', '😫', '😩'],
  symbols: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '💔', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '⭐', '🌟', '✨', '⚡', '🔥', '💫', '☀️', '🌈', '☁️', '❄️', '💧', '🌊', '🎵'],
  favorites: ['👍', '👎', '👏', '🙌', '🤝', '🙏', '✌️', '🤞', '🤟', '🤘', '👌', '🤌', '👈', '👉', '👆', '👇', '☝️', '✋', '🤚', '🖐️'],
};

const kaomojiList = [
  '(◕‿◕)', '(╯°□°)╯︵ ┻━┻', '¯\\_(ツ)_/¯', '(ノಠ益ಠ)ノ彡┻━┻',
  '(づ￣ ³￣)づ', '(•_•) ( •_•)>⌐■-■ (⌐■_■)', '(ง •̀_•́)ง',
  '(☞ﾟヮﾟ)☞', '┬─┬ノ( º _ ºノ)', '(ﾉ◕ヮ◕)ﾉ*:・ﾟ✧',
  '( ͡° ͜ʖ ͡°)', '(╥_╥)', '(⊃｡•́‿•̀｡)⊃', 'ʕ•ᴥ•ʔ',
  '(⌐■_■)', '(☉_☉)', '(•̀ᴗ•́)و', '(ﾉ´ヮ`)ﾉ*: ・゚✧',
];

const symbolsList = [
  '→', '←', '↑', '↓', '↔', '⇒', '⇐', '⇑', '⇓', '⇔',
  '•', '◦', '▪', '▫', '★', '☆', '♠', '♣', '♥', '♦',
  '©', '®', '™', '℃', '℉', '°', '±', '×', '÷', '≈',
  '≠', '≤', '≥', '∞', '∑', '∏', '√', '∫', '∂', '∆',
  '⌘', '⌥', '⇧', '⌃', '⎋', '⏎', '⌫', '⌦', '⇥', '␣',
];

const POPUP_WIDTH = 420;
const POPUP_HEIGHT = 480;

export function ClipboardEmojiPopup() {
  const { currentTheme } = useAppStore();
  const popupRadius = currentTheme.popupCornerRadius ?? 12;
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<PopupTab>('clipboard');
  const [search, setSearch] = useState('');
  const [clipboardItems, setClipboardItems] = useState(mockClipboard);
  const [emojiCategory, setEmojiCategory] = useState('recent');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const popupRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Toggle with keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.key === 'Meta') && e.key === 'v') {
        e.preventDefault();
        setIsOpen(true);
        setActiveTab('clipboard');
      }
      if ((e.metaKey || e.key === 'Meta') && e.key === '.') {
        e.preventDefault();
        setIsOpen(true);
        setActiveTab('emoji');
      }
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Focus search on open, reset index
  useEffect(() => {
    if (isOpen) {
      setSelectedIndex(0);
      setTimeout(() => searchRef.current?.focus(), 50);
    } else {
      setSearch('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // Click outside to close
  useEffect(() => {
    if (!isOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [isOpen]);

  const togglePin = (id: string) => {
    setClipboardItems(items =>
      items.map(item => item.id === id ? { ...item, pinned: !item.pinned } : item)
    );
  };

  const removeItem = (id: string) => {
    setClipboardItems(items => items.filter(item => item.id !== id));
  };

  const copyItem = (text: string, id?: string) => {
    navigator.clipboard.writeText(text);
    if (id) {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    }
  };

  const filteredClipboard = clipboardItems.filter(item =>
    item.preview.toLowerCase().includes(search.toLowerCase())
  );
  const sortedClipboard = [
    ...filteredClipboard.filter(i => i.pinned),
    ...filteredClipboard.filter(i => !i.pinned),
  ];

  const filteredEmojis = search
    ? Object.values(emojiData).flat()
    : emojiData[emojiCategory] || [];

  // Get current items for arrow key nav
  const getCurrentItems = useCallback((): string[] => {
    if (activeTab === 'clipboard') return sortedClipboard.map(i => i.id);
    if (activeTab === 'emoji') return filteredEmojis.map((_, i) => `emoji_${i}`);
    if (activeTab === 'symbols') return symbolsList.map((_, i) => `sym_${i}`);
    if (activeTab === 'kaomoji') return kaomojiList.map((_, i) => `kao_${i}`);
    return [];
  }, [activeTab, sortedClipboard, filteredEmojis]);

  // Arrow key navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const items = getCurrentItems();
      if (items.length === 0) return;

      const isGrid = activeTab === 'emoji' || activeTab === 'symbols';
      const cols = isGrid ? 10 : 1;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => Math.min(prev + cols, items.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => Math.max(prev - cols, 0));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSelectedIndex(prev => Math.min(prev + 1, items.length - 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSelectedIndex(prev => Math.max(prev - 1, 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const id = items[selectedIndex];
        if (!id) return;
        if (activeTab === 'clipboard') {
          const item = sortedClipboard[selectedIndex];
          if (item) copyItem(item.preview, item.id);
        } else if (activeTab === 'emoji') {
          const emoji = filteredEmojis[selectedIndex];
          if (emoji) copyItem(emoji, id);
        } else if (activeTab === 'symbols') {
          const sym = symbolsList[selectedIndex];
          if (sym) copyItem(sym, id);
        } else if (activeTab === 'kaomoji') {
          const kao = kaomojiList[selectedIndex];
          if (kao) copyItem(kao, id);
        }
      } else if (e.key === 'Delete' && activeTab === 'clipboard') {
        const item = sortedClipboard[selectedIndex];
        if (item) removeItem(item.id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, activeTab, selectedIndex, getCurrentItems, sortedClipboard, filteredEmojis]);

  // Reset index on tab/search change
  useEffect(() => {
    setSelectedIndex(0);
  }, [activeTab, search, emojiCategory]);

  // Scroll selected item into view
  useEffect(() => {
    if (!scrollRef.current) return;
    const selected = scrollRef.current.querySelector('[data-selected="true"]');
    if (selected) {
      selected.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [selectedIndex]);

  const typeIcon = (type: ClipboardEntry['type']) => {
    switch (type) {
      case 'link': return '🔗';
      case 'code': return '💻';
      case 'image': return '🖼️';
      default: return '📄';
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => { setIsOpen(true); setActiveTab('clipboard'); }}
        className="fixed bottom-6 right-6 z-50 w-12 h-12 rounded-full bg-primary text-primary-foreground shadow-lg hover:bg-primary/90 transition-all flex items-center justify-center"
        title="Open Clipboard / Emoji (Super+V)"
      >
        <Clipboard className="w-5 h-5" />
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-[2px]">
      <div
        ref={popupRef}
        className="border border-border bg-popover shadow-2xl flex flex-col overflow-hidden animate-in fade-in-0 zoom-in-95 duration-150"
        style={{ width: POPUP_WIDTH, height: POPUP_HEIGHT, borderRadius: `${popupRadius}px` }}
      >
        {/* Header with tabs */}
        <div className="flex items-center justify-between px-4 pt-3 pb-0 shrink-0">
          <div className="flex items-center gap-1">
            {[
              { id: 'clipboard' as PopupTab, label: 'Clipboard', icon: Clipboard },
              { id: 'emoji' as PopupTab, label: 'Emoji', icon: Smile },
              { id: 'symbols' as PopupTab, label: 'Symbols', icon: Hash },
              { id: 'kaomoji' as PopupTab, label: 'Kaomoji', icon: Star },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id); setSearch(''); }}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors',
                  activeTab === tab.id
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                <tab.icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            ))}
          </div>
          <button onClick={() => setIsOpen(false)} className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search */}
        <div className="px-4 py-2 shrink-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              ref={searchRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={activeTab === 'clipboard' ? 'Search clipboard...' : 'Search...'}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-muted border-0 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
        </div>

        {/* Content - fixed scrollable area */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-2 pb-2 min-h-0">
          {/* Clipboard Tab */}
          {activeTab === 'clipboard' && (
            <div className="space-y-0.5">
              {sortedClipboard.length === 0 && (
                <p className="text-center text-sm text-muted-foreground py-8">No clipboard entries</p>
              )}
              {sortedClipboard.map((item, idx) => (
                <ClipboardRow
                  key={item.id}
                  item={item}
                  copiedId={copiedId}
                  typeIcon={typeIcon}
                  onCopy={copyItem}
                  onPin={togglePin}
                  onRemove={removeItem}
                  isSelected={selectedIndex === idx}
                />
              ))}
            </div>
          )}

          {/* Emoji Tab */}
          {activeTab === 'emoji' && (
            <div>
              <div className="flex gap-1 px-2 pb-2">
                {emojiCategories.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setEmojiCategory(cat.id)}
                    className={cn(
                      'flex items-center gap-1 px-2.5 py-1 text-xs rounded-md transition-colors',
                      emojiCategory === cat.id ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    <cat.icon className="w-3 h-3" />
                    {cat.label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-10 gap-0.5 px-2">
                {filteredEmojis.map((emoji, i) => (
                  <button
                    key={i}
                    data-selected={selectedIndex === i}
                    onClick={() => copyItem(emoji, `emoji_${i}`)}
                    className={cn(
                      'w-9 h-9 flex items-center justify-center text-xl rounded-md hover:bg-muted transition-colors',
                      selectedIndex === i && 'bg-primary/20 ring-2 ring-primary/50'
                    )}
                    title={emoji}
                  >
                    {copiedId === `emoji_${i}` ? <Check className="w-4 h-4 text-primary" /> : emoji}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Symbols Tab */}
          {activeTab === 'symbols' && (
            <div className="grid grid-cols-10 gap-0.5 px-2">
              {symbolsList.map((sym, i) => (
                <button
                  key={i}
                  data-selected={selectedIndex === i}
                  onClick={() => copyItem(sym, `sym_${i}`)}
                  className={cn(
                    'w-9 h-9 flex items-center justify-center text-base font-mono rounded-md hover:bg-muted transition-colors text-foreground',
                    selectedIndex === i && 'bg-primary/20 ring-2 ring-primary/50'
                  )}
                  title={sym}
                >
                  {copiedId === `sym_${i}` ? <Check className="w-4 h-4 text-primary" /> : sym}
                </button>
              ))}
            </div>
          )}

          {/* Kaomoji Tab */}
          {activeTab === 'kaomoji' && (
            <div className="space-y-0.5 px-2">
              {kaomojiList.map((kao, i) => (
                <button
                  key={i}
                  data-selected={selectedIndex === i}
                  onClick={() => copyItem(kao, `kao_${i}`)}
                  className={cn(
                    'w-full flex items-center justify-between px-3 py-2 text-sm rounded-lg hover:bg-muted transition-colors group',
                    selectedIndex === i && 'bg-primary/20 ring-2 ring-primary/50'
                  )}
                >
                  <span className="font-mono text-foreground">{kao}</span>
                  {copiedId === `kao_${i}` ? (
                    <Check className="w-3.5 h-3.5 text-primary" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer hints */}
        <div className="px-4 py-2 border-t border-border flex items-center justify-between text-[10px] text-muted-foreground shrink-0">
          {activeTab === 'clipboard' ? (
            <>
              <span>↑↓ navigate</span>
              <span>Enter = paste</span>
              <span>Del = remove</span>
              <span>Esc = close</span>
            </>
          ) : (
            <>
              <span>Arrow keys = navigate</span>
              <span>Enter = copy</span>
              <span>Esc = close</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ClipboardRow({
  item,
  copiedId,
  typeIcon,
  onCopy,
  onPin,
  onRemove,
  isSelected,
}: {
  item: ClipboardEntry;
  copiedId: string | null;
  typeIcon: (type: ClipboardEntry['type']) => string;
  onCopy: (text: string, id: string) => void;
  onPin: (id: string) => void;
  onRemove: (id: string) => void;
  isSelected: boolean;
}) {
  return (
    <div
      data-selected={isSelected}
      className={cn(
        'group flex items-start gap-2 px-3 py-2 rounded-lg hover:bg-muted cursor-pointer transition-colors',
        isSelected && 'bg-primary/20 ring-2 ring-primary/50'
      )}
      onClick={() => onCopy(item.preview, item.id)}
    >
      <span className="text-sm mt-0.5 shrink-0">{typeIcon(item.type)}</span>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-foreground truncate">{item.preview}</p>
        <p className="text-[10px] text-muted-foreground">{item.timestamp}</p>
      </div>
      <div className="flex items-center gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
        {copiedId === item.id ? (
          <Check className="w-3.5 h-3.5 text-primary" />
        ) : (
          <>
            <button
              onClick={(e) => { e.stopPropagation(); onPin(item.id); }}
              className={cn('p-1 rounded hover:bg-background transition-colors', item.pinned ? 'text-primary' : 'text-muted-foreground')}
              title={item.pinned ? 'Unpin' : 'Pin'}
            >
              <Pin className="w-3 h-3" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onRemove(item.id); }}
              className="p-1 rounded text-muted-foreground hover:text-destructive hover:bg-background transition-colors"
              title="Remove"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
