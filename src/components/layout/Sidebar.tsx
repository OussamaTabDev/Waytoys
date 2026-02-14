import { 
  LayoutDashboard, 
  Rocket, 
  Layout, 
  Pipette, 
  ScanText, 
  ImageDown,
  Video,
  Coffee,
  Pin,
  Keyboard,
  Palette,
  Puzzle,
  Settings,
  ChevronDown,
  Terminal,
  ClipboardPaste,
  LayoutGrid,
  Ruler,
  HelpCircle,
  ZoomIn,
  Eye,
  FileEdit,
  Lock,
  Mouse,
  Languages,
  FileCode,
  Variable,
  Database,
  Clipboard,
  Smile,
  Camera,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import { useAppStore } from '@/stores/appStore';
import { cn } from '@/lib/utils';
import { useState } from 'react';

const navSections = [
  {
    title: 'Overview',
    items: [
      { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    ],
  },
  {
    title: 'Productivity',
    items: [
      { id: 'launcher', name: 'PowerToys Run', icon: Rocket },
      { id: 'command-palette', name: 'Command Palette', icon: Terminal },
      { id: 'advanced-paste', name: 'Advanced Paste', icon: ClipboardPaste },
      { id: 'clipboard-history', name: 'Clipboard History', icon: Clipboard },
      { id: 'emoji-picker', name: 'Emoji & Symbols', icon: Smile },
      { id: 'workspaces', name: 'Workspaces', icon: LayoutGrid },
    ],
  },
  {
    title: 'Window Management',
    items: [
      { id: 'fancy-zones', name: 'FancyZones', icon: Layout },
      { id: 'always-on-top', name: 'Always On Top', icon: Pin },
    ],
  },
  {
    title: 'Utilities',
    items: [
      { id: 'color-picker', name: 'Color Picker', icon: Pipette },
      { id: 'screenshot-tool', name: 'Screenshot Tool', icon: Camera },
      { id: 'screen-ruler', name: 'Screen Ruler', icon: Ruler },
      { id: 'text-extractor', name: 'Text Extractor', icon: ScanText },
      { id: 'shortcut-guide', name: 'Shortcut Guide', icon: HelpCircle },
      { id: 'zoomit', name: 'ZoomIt', icon: ZoomIn },
    ],
  },
  {
    title: 'Files',
    items: [
      { id: 'peek', name: 'Peek', icon: Eye },
      { id: 'image-resizer', name: 'Image Resizer', icon: ImageDown },
      { id: 'power-rename', name: 'PowerRename', icon: FileEdit },
      { id: 'file-locksmith', name: 'File Locksmith', icon: Lock },
    ],
  },
  {
    title: 'Input',
    items: [
      { id: 'keyboard-manager', name: 'Keyboard Manager', icon: Keyboard },
      { id: 'mouse-utilities', name: 'Mouse Utilities', icon: Mouse },
      { id: 'quick-accent', name: 'Quick Accent', icon: Languages },
    ],
  },
  {
    title: 'System',
    items: [
      { id: 'awake', name: 'Awake', icon: Coffee },
      { id: 'video-conference', name: 'Video Conference', icon: Video },
      { id: 'hosts-editor', name: 'Hosts Editor', icon: FileCode },
      { id: 'env-variables', name: 'Environment Variables', icon: Variable },
      { id: 'registry-preview', name: 'Registry Preview', icon: Database },
    ],
  },
  {
    title: 'Settings',
    items: [
      { id: 'shortcuts', name: 'Shortcuts', icon: Keyboard },
      { id: 'themes', name: 'Appearance', icon: Palette },
      { id: 'plugins', name: 'Plugins', icon: Puzzle },
      { id: 'settings', name: 'General', icon: Settings },
    ],
  },
];

export function Sidebar() {
  const { activePage, setActivePage, tools, currentTheme, setTheme } = useAppStore();
  const [expandedSections, setExpandedSections] = useState<string[]>(['Overview', 'Productivity', 'Window Management', 'Utilities', 'Settings']);

  const sb = currentTheme.sidebar ?? {
    collapsible: true,
    collapsed: false,
    iconOnly: false,
    width: 256,
    position: 'left',
    style: 'default',
    showLogo: true,
    showUserSection: true,
  };

  const isCollapsed = sb.collapsed || sb.iconOnly;
  const sidebarWidth = isCollapsed ? 64 : sb.width;

  const toggleSection = (title: string) => {
    setExpandedSections((prev) =>
      prev.includes(title) ? prev.filter((t) => t !== title) : [...prev, title]
    );
  };

  const toggleCollapse = () => {
    if (!sb.collapsible) return;
    setTheme({ sidebar: { ...sb, collapsed: !sb.collapsed } });
  };

  const getToolStatus = (id: string) => {
    const tool = tools.find((t) => t.id === id);
    return tool?.status;
  };

  return (
    <aside
      className={cn(
        'h-full bg-sidebar border-sidebar-border flex flex-col transition-all duration-200 shrink-0',
        sb.position === 'left' ? 'border-r' : 'border-l',
        sb.style === 'floating' && 'rounded-xl m-2 border shadow-lg',
      )}
      style={{ width: sidebarWidth }}
    >
      {/* Logo */}
      {sb.showLogo && (
        <div className={cn('border-b border-sidebar-border', isCollapsed ? 'p-3' : 'p-5')}>
          <div className={cn('flex items-center', isCollapsed ? 'justify-center' : 'gap-3')}>
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center shrink-0">
              <Rocket className="w-5 h-5 text-primary-foreground" />
            </div>
            {!isCollapsed && (
              <div>
                <h1 className="font-semibold text-foreground">WayToys</h1>
                <p className="text-xs text-muted-foreground">v1.0.0</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className={cn('flex-1 overflow-y-auto py-4', isCollapsed ? 'px-1.5' : 'px-3')}>
        {navSections.map((section) => (
          <div key={section.title} className="mb-2">
            {!isCollapsed && (
              <button
                onClick={() => toggleSection(section.title)}
                className="flex items-center justify-between w-full px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
              >
                {section.title}
                <ChevronDown
                  className={cn(
                    'w-3 h-3 transition-transform duration-200',
                    expandedSections.includes(section.title) ? 'rotate-0' : '-rotate-90'
                  )}
                />
              </button>
            )}
            
            {(isCollapsed || expandedSections.includes(section.title)) && (
              <div className={cn('space-y-0.5', !isCollapsed && 'mt-0.5')}>
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const status = getToolStatus(item.id);
                  const isActive = activePage === item.id;
                  
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActivePage(item.id)}
                      title={isCollapsed ? item.name : undefined}
                      className={cn(
                        'nav-item w-full',
                        isCollapsed ? 'justify-center px-2' : 'text-left',
                        isActive && 'nav-item-active'
                      )}
                    >
                      <Icon className="w-4 h-4 flex-shrink-0" />
                      {!isCollapsed && (
                        <>
                          <span className="flex-1 truncate text-sm">{item.name}</span>
                          {status && (
                            <span
                              className={cn(
                                'status-dot',
                                status === 'active' && 'status-dot-active',
                                status === 'inactive' && 'status-dot-inactive',
                                status === 'error' && 'status-dot-error'
                              )}
                            />
                          )}
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </nav>

      {/* Collapse Toggle */}
      {sb.collapsible && (
        <div className="px-2 py-1 border-t border-sidebar-border">
          <button
            onClick={toggleCollapse}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-sidebar-accent transition-colors"
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <ChevronsRight className="w-4 h-4" /> : <ChevronsLeft className="w-4 h-4" />}
            {!isCollapsed && <span className="text-xs">Collapse</span>}
          </button>
        </div>
      )}

      {/* Footer */}
      {sb.showUserSection && (
        <div className={cn('border-t border-sidebar-border', isCollapsed ? 'p-2' : 'p-4')}>
          <div className={cn('flex items-center', isCollapsed ? 'justify-center' : 'gap-3 px-2')}>
            <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0">
              <span className="text-sm font-medium text-muted-foreground">U</span>
            </div>
            {!isCollapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">User</p>
                <p className="text-xs text-muted-foreground">System</p>
              </div>
            )}
          </div>
        </div>
      )}
    </aside>
  );
}
