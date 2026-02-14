import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { toolsData } from '@/data/toolsData';

export interface Tool {
  id: string;
  name: string;
  description: string;
  icon: string;
  enabled: boolean;
  shortcut: string;
  status: 'active' | 'inactive' | 'error';
  category: 'productivity' | 'utility' | 'system';
}

export interface Shortcut {
  id: string;
  toolId: string;
  keys: string[];
  action: string;
  hasConflict: boolean;
}

export interface WindowControls {
  enabled: boolean;
  layout: 'left' | 'right';
  style: 'macos' | 'windows' | 'gnome' | 'kde' | 'hyprland';
  showClose: boolean;
  showMinimize: boolean;
  showMaximize: boolean;
}

export interface TopBarConfig {
  showPageTitle: boolean;
  showSearch: boolean;
  searchPosition: 'left' | 'center' | 'right';
  showNotifications: boolean;
  showSettingsButton: boolean;
  showAppearanceButton: boolean;
  showPluginsButton: boolean;
  showShortcutsButton: boolean;
  quickLinksPosition: 'left' | 'right';
  height: 'compact' | 'default' | 'tall';
  showDivider: boolean;
  backdropBlur: boolean;
}

export interface SidebarConfig {
  collapsible: boolean;
  collapsed: boolean;
  iconOnly: boolean;
  width: number;
  position: 'left' | 'right';
  style: 'default' | 'below-topbar' | 'floating';
  showLogo: boolean;
  showUserSection: boolean;
}

export interface CommandPaletteConfig {
  position: 'top' | 'center' | 'bottom';
  backdropBlur: boolean;
  blurAmount: number;
  width: 'narrow' | 'default' | 'wide';
}

export interface Theme {
  preset: 'gnome' | 'kde' | 'mint' | 'custom';
  mode: 'dark' | 'light' | 'system';
  colorTemperature: 'warm' | 'neutral' | 'cool';
  surface: 'glass' | 'flat';
  accent: string;
  primaryBackground: string;
  cardBackground: string;
  accentUsage: 'buttons' | 'buttons-highlights' | 'full';
  followSystemAccent: boolean;
  radius: 'sharp' | 'rounded' | 'pill' | 'custom';
  customRadius: number;
  spacing: 'compact' | 'comfortable' | 'spacious';
  paddingScale: 'tight' | 'normal' | 'relaxed';
  elementHeight: 'small' | 'default' | 'tall';
  enableShadows: boolean;
  enableGlow: boolean;
  enableBorders: boolean;
  borderThickness: number;
  borderOpacity: number;
  font: string;
  fontSize: 'small' | 'default' | 'large';
  fontWeight: 'light' | 'regular' | 'medium' | 'bold';
  monoFont: string;
  enableAnimations: boolean;
  animationSpeed: 'instant' | 'fast' | 'normal';
  reduceMotion: boolean;
  enableTransparency: boolean;
  blurStrength: number;
  opacity: number;
  respectCompositor: boolean;
  windowControls: WindowControls;
  windowCornerRadius: number;
  popupCornerRadius: number;
  topBar: TopBarConfig;
  sidebar: SidebarConfig;
  commandPalette: CommandPaletteConfig;
  toolCardColor: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  timestamp: Date;
  read: boolean;
}

export interface Settings {
  startOnBoot: boolean;
  startMinimized: boolean;
  checkUpdates: boolean;
  language: string;
  animations: 'normal' | 'fast' | 'reduced' | 'off';
  hardwareAcceleration: boolean;
  debugMode: boolean;
  sendUsageData: boolean;
}

export interface ThemeProfile {
  id: string;
  name: string;
  theme: Theme;
}

// Tool-specific shortcuts stored by toolId and action
export interface ToolShortcutEntry {
  toolId: string;
  action: string;
  keys: string[];
  context?: string;
  hasConflict?: boolean;
}

interface AppState {
  tools: Tool[];
  shortcuts: Shortcut[];
  toolShortcuts: ToolShortcutEntry[];
  currentTheme: Theme;
  savedProfiles: ThemeProfile[];
  activePage: string;
  searchQuery: string;
  notifications: Notification[];
  settings: Settings;
  
  setActivePage: (page: string) => void;
  setSearchQuery: (query: string) => void;
  toggleTool: (toolId: string) => void;
  updateShortcut: (shortcutId: string, keys: string[]) => void;
  updateToolShortcut: (toolId: string, keys: string[]) => void;
  updateToolShortcutByAction: (toolId: string, action: string, keys: string[]) => void;
  getToolShortcuts: (toolId: string) => ToolShortcutEntry[];
  getAllShortcuts: () => ToolShortcutEntry[];
  resetShortcuts: () => void;
  setTheme: (theme: Partial<Theme>) => void;
  applyThemePreset: (preset: 'gnome' | 'kde' | 'mint' | 'custom') => void;
  resetToPreset: () => void;
  resetAll: () => void;
  saveProfile: (name: string) => void;
  loadProfile: (id: string) => void;
  deleteProfile: (id: string) => void;
  exportTheme: () => string;
  importTheme: (json: string) => boolean;
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;
  updateSettings: (settings: Partial<Settings>) => void;
}

const defaultTools: Tool[] = [
  // Productivity
  {
    id: 'launcher',
    name: 'PowerToys Run',
    description: 'Quick launcher for apps, files, and commands',
    icon: 'Rocket',
    enabled: true,
    shortcut: 'Alt + Space',
    status: 'active',
    category: 'productivity',
  },
  {
    id: 'command-palette',
    name: 'Command Palette',
    description: 'Quick access to all system and app commands',
    icon: 'Terminal',
    enabled: true,
    shortcut: 'Ctrl + Shift + P',
    status: 'active',
    category: 'productivity',
  },
  {
    id: 'advanced-paste',
    name: 'Advanced Paste',
    description: 'Paste clipboard content in multiple formats',
    icon: 'ClipboardPaste',
    enabled: true,
    shortcut: 'Win + Shift + V',
    status: 'active',
    category: 'productivity',
  },
  {
    id: 'workspaces',
    name: 'Workspaces',
    description: 'Save and restore window layouts',
    icon: 'LayoutGrid',
    enabled: false,
    shortcut: 'Win + Ctrl + W',
    status: 'inactive',
    category: 'productivity',
  },
  // Window Management
  {
    id: 'fancy-zones',
    name: 'FancyZones',
    description: 'Snap windows to custom screen zones',
    icon: 'Layout',
    enabled: true,
    shortcut: 'Win + Shift + `',
    status: 'active',
    category: 'productivity',
  },
  {
    id: 'always-on-top',
    name: 'Always On Top',
    description: 'Pin any window above all others',
    icon: 'Pin',
    enabled: true,
    shortcut: 'Win + Ctrl + T',
    status: 'active',
    category: 'system',
  },
  // Utilities
  {
    id: 'color-picker',
    name: 'Color Picker',
    description: 'Pick colors from anywhere on screen',
    icon: 'Pipette',
    enabled: true,
    shortcut: 'Win + Shift + C',
    status: 'active',
    category: 'utility',
  },
  {
    id: 'screen-ruler',
    name: 'Screen Ruler',
    description: 'Measure anything on screen in pixels',
    icon: 'Ruler',
    enabled: true,
    shortcut: 'Win + Shift + M',
    status: 'active',
    category: 'utility',
  },
  {
    id: 'text-extractor',
    name: 'Text Extractor',
    description: 'Extract text from any area on screen (OCR)',
    icon: 'ScanText',
    enabled: true,
    shortcut: 'Win + Shift + T',
    status: 'active',
    category: 'utility',
  },
  {
    id: 'shortcut-guide',
    name: 'Shortcut Guide',
    description: 'Overlay showing available Windows shortcuts',
    icon: 'HelpCircle',
    enabled: true,
    shortcut: 'Hold Win',
    status: 'active',
    category: 'utility',
  },
  {
    id: 'zoomit',
    name: 'ZoomIt',
    description: 'Screen zoom and annotation for presentations',
    icon: 'ZoomIn',
    enabled: false,
    shortcut: 'Ctrl + 1',
    status: 'inactive',
    category: 'utility',
  },
  // Files
  {
    id: 'peek',
    name: 'Peek',
    description: 'Quick preview files without opening them',
    icon: 'Eye',
    enabled: true,
    shortcut: 'Ctrl + Space',
    status: 'active',
    category: 'utility',
  },
  {
    id: 'image-resizer',
    name: 'Image Resizer',
    description: 'Batch resize images from context menu',
    icon: 'ImageDown',
    enabled: true,
    shortcut: 'Right-click menu',
    status: 'active',
    category: 'utility',
  },
  {
    id: 'power-rename',
    name: 'PowerRename',
    description: 'Batch rename files with regex support',
    icon: 'FileEdit',
    enabled: true,
    shortcut: 'Right-click menu',
    status: 'active',
    category: 'utility',
  },
  {
    id: 'file-locksmith',
    name: 'File Locksmith',
    description: 'Find which process is locking a file',
    icon: 'Lock',
    enabled: false,
    shortcut: 'Right-click menu',
    status: 'inactive',
    category: 'utility',
  },
  // Input
  {
    id: 'keyboard-manager',
    name: 'Keyboard Manager',
    description: 'Remap keys and create custom shortcuts',
    icon: 'Keyboard',
    enabled: true,
    shortcut: 'Settings',
    status: 'active',
    category: 'system',
  },
  {
    id: 'mouse-utilities',
    name: 'Mouse Utilities',
    description: 'Enhance mouse with visual aids',
    icon: 'Mouse',
    enabled: true,
    shortcut: 'Double Ctrl',
    status: 'active',
    category: 'system',
  },
  {
    id: 'quick-accent',
    name: 'Quick Accent',
    description: 'Type accented characters quickly',
    icon: 'Languages',
    enabled: false,
    shortcut: 'Hold key',
    status: 'inactive',
    category: 'system',
  },
  // System
  {
    id: 'awake',
    name: 'Awake',
    description: 'Keep PC awake without changing power settings',
    icon: 'Coffee',
    enabled: true,
    shortcut: 'Tray icon',
    status: 'active',
    category: 'system',
  },
  {
    id: 'video-conference',
    name: 'Video Conference Mute',
    description: 'Global mic/camera mute controls',
    icon: 'Video',
    enabled: false,
    shortcut: 'Win + Shift + Q',
    status: 'inactive',
    category: 'system',
  },
  // New Tools
  {
    id: 'clipboard-history',
    name: 'Clipboard History',
    description: 'Searchable clipboard history with pinning and privacy',
    icon: 'Clipboard',
    enabled: true,
    shortcut: 'Super + V',
    status: 'active',
    category: 'productivity',
  },
  {
    id: 'emoji-picker',
    name: 'Emoji & Symbols',
    description: 'Quick emoji, symbol, and kaomoji picker',
    icon: 'Smile',
    enabled: true,
    shortcut: 'Super + .',
    status: 'active',
    category: 'productivity',
  },
  {
    id: 'screenshot-tool',
    name: 'Screenshot Tool',
    description: 'Region, window, and fullscreen capture with annotations',
    icon: 'Camera',
    enabled: true,
    shortcut: 'Super + Shift + S',
    status: 'active',
    category: 'utility',
  },
  // Developer
  {
    id: 'hosts-editor',
    name: 'Hosts File Editor',
    description: 'Edit system hosts file with friendly UI',
    icon: 'FileCode',
    enabled: false,
    shortcut: 'Settings',
    status: 'inactive',
    category: 'system',
  },
  {
    id: 'env-variables',
    name: 'Environment Variables',
    description: 'Manage system environment variables',
    icon: 'Variable',
    enabled: false,
    shortcut: 'Settings',
    status: 'inactive',
    category: 'system',
  },
  {
    id: 'registry-preview',
    name: 'Registry Preview',
    description: 'Preview and edit registry files',
    icon: 'Database',
    enabled: false,
    shortcut: 'Right-click menu',
    status: 'inactive',
    category: 'system',
  },
];

const defaultShortcuts: Shortcut[] = [
  { id: '1', toolId: 'launcher', keys: ['Ctrl', 'Space'], action: 'Open App Launcher', hasConflict: false },
  { id: '2', toolId: 'color-picker', keys: ['Alt', 'C'], action: 'Pick Color', hasConflict: false },
  { id: '3', toolId: 'always-on-top', keys: ['Super', 'T'], action: 'Toggle Always on Top', hasConflict: false },
  { id: '4', toolId: 'awake', keys: ['Ctrl', 'Alt', 'A'], action: 'Toggle Awake', hasConflict: false },
  { id: '5', toolId: 'ocr', keys: ['Ctrl', 'Shift', 'T'], action: 'Extract Text', hasConflict: true },
  { id: '6', toolId: 'video-mute', keys: ['Ctrl', 'Shift', 'M'], action: 'Toggle Mute', hasConflict: false },
];

const defaultNotifications: Notification[] = [
  {
    id: '1',
    title: 'Welcome to WayToys',
    message: 'Your productivity suite is ready to use',
    type: 'success',
    timestamp: new Date(Date.now() - 60000),
    read: false,
  },
  {
    id: '2',
    title: 'Shortcut Conflict Detected',
    message: 'Ctrl+Shift+T conflicts with system shortcut',
    type: 'warning',
    timestamp: new Date(Date.now() - 3600000),
    read: false,
  },
];

const defaultTheme: Theme = {
  preset: 'gnome',
  mode: 'dark',
  colorTemperature: 'neutral',
  surface: 'glass',
  accent: '#3584e4',
  primaryBackground: '#0f1419',
  cardBackground: '#1a1f26',
  accentUsage: 'buttons-highlights',
  followSystemAccent: false,
  radius: 'pill',
  customRadius: 12,
  spacing: 'comfortable',
  paddingScale: 'normal',
  elementHeight: 'default',
  enableShadows: true,
  enableGlow: true,
  enableBorders: true,
  borderThickness: 1,
  borderOpacity: 50,
  font: 'Cantarell',
  fontSize: 'default',
  fontWeight: 'regular',
  monoFont: 'JetBrains Mono',
  enableAnimations: true,
  animationSpeed: 'normal',
  reduceMotion: false,
  enableTransparency: true,
  blurStrength: 12,
  opacity: 80,
  respectCompositor: true,
  windowControls: {
    enabled: true,
    layout: 'right',
    style: 'gnome',
    showClose: true,
    showMinimize: true,
    showMaximize: true,
  },
  windowCornerRadius: 12,
  popupCornerRadius: 12,
  topBar: {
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
  },
  sidebar: {
    collapsible: true,
    collapsed: false,
    iconOnly: false,
    width: 256,
    position: 'left',
    style: 'default',
    showLogo: true,
    showUserSection: true,
  },
  commandPalette: {
    position: 'top',
    backdropBlur: true,
    blurAmount: 2,
    width: 'default',
  },
  toolCardColor: '',
};

const themePresets: Record<'gnome' | 'kde' | 'mint', Partial<Theme>> = {
  gnome: {
    mode: 'dark',
    colorTemperature: 'neutral',
    surface: 'glass',
    accent: '#3584e4',
    primaryBackground: '#1e1e1e',
    cardBackground: '#2d2d2d',
    accentUsage: 'buttons-highlights',
    radius: 'pill',
    customRadius: 12,
    spacing: 'spacious',
    paddingScale: 'relaxed',
    elementHeight: 'default',
    enableShadows: true,
    enableGlow: true,
    enableBorders: false,
    borderThickness: 1,
    borderOpacity: 30,
    font: 'Cantarell',
    fontSize: 'default',
    fontWeight: 'regular',
    monoFont: 'JetBrains Mono',
    enableAnimations: true,
    animationSpeed: 'normal',
    enableTransparency: true,
    blurStrength: 16,
    opacity: 85,
    windowControls: { enabled: true, layout: 'right', style: 'gnome', showClose: true, showMinimize: false, showMaximize: false },
    windowCornerRadius: 12,
    popupCornerRadius: 12,
    topBar: { showPageTitle: true, showSearch: true, searchPosition: 'center', showNotifications: true, showSettingsButton: true, showAppearanceButton: true, showPluginsButton: false, showShortcutsButton: false, quickLinksPosition: 'right', height: 'default', showDivider: true, backdropBlur: true },
    sidebar: { collapsible: true, collapsed: false, iconOnly: false, width: 256, position: 'left', style: 'default', showLogo: true, showUserSection: true },
  },
  kde: {
    mode: 'dark',
    colorTemperature: 'cool',
    surface: 'glass',
    accent: '#3daee9',
    primaryBackground: '#1b1e20',
    cardBackground: '#232629',
    accentUsage: 'full',
    radius: 'sharp',
    customRadius: 4,
    spacing: 'compact',
    paddingScale: 'tight',
    elementHeight: 'small',
    enableShadows: true,
    enableGlow: false,
    enableBorders: true,
    borderThickness: 1,
    borderOpacity: 60,
    font: 'Noto Sans',
    fontSize: 'small',
    fontWeight: 'regular',
    monoFont: 'Hack',
    enableAnimations: true,
    animationSpeed: 'fast',
    enableTransparency: true,
    blurStrength: 8,
    opacity: 90,
    windowControls: { enabled: true, layout: 'right', style: 'kde', showClose: true, showMinimize: true, showMaximize: true },
    windowCornerRadius: 4,
    popupCornerRadius: 4,
    topBar: { showPageTitle: true, showSearch: true, searchPosition: 'right', showNotifications: true, showSettingsButton: true, showAppearanceButton: true, showPluginsButton: false, showShortcutsButton: false, quickLinksPosition: 'right', height: 'compact', showDivider: true, backdropBlur: true },
    sidebar: { collapsible: true, collapsed: false, iconOnly: false, width: 240, position: 'left', style: 'default', showLogo: true, showUserSection: true },
  },
  mint: {
    mode: 'dark',
    colorTemperature: 'warm',
    surface: 'glass',
    accent: '#8bb158',
    primaryBackground: '#2f2f2f',
    cardBackground: '#3a3a3a',
    accentUsage: 'buttons',
    radius: 'rounded',
    customRadius: 8,
    spacing: 'comfortable',
    paddingScale: 'normal',
    elementHeight: 'default',
    enableShadows: true,
    enableGlow: false,
    enableBorders: true,
    borderThickness: 1,
    borderOpacity: 50,
    font: 'Ubuntu',
    fontSize: 'default',
    fontWeight: 'regular',
    monoFont: 'Ubuntu Mono',
    enableAnimations: true,
    animationSpeed: 'normal',
    enableTransparency: false,
    blurStrength: 0,
    opacity: 100,
    windowControls: { enabled: true, layout: 'right', style: 'kde', showClose: true, showMinimize: true, showMaximize: true },
    windowCornerRadius: 8,
    popupCornerRadius: 8,
    topBar: { showPageTitle: true, showSearch: true, searchPosition: 'right', showNotifications: true, showSettingsButton: true, showAppearanceButton: true, showPluginsButton: false, showShortcutsButton: false, quickLinksPosition: 'right', height: 'default', showDivider: true, backdropBlur: false },
    sidebar: { collapsible: true, collapsed: false, iconOnly: false, width: 256, position: 'left', style: 'default', showLogo: true, showUserSection: true },
  },
};

// Initialize tool shortcuts from toolsData
const initializeToolShortcuts = (): ToolShortcutEntry[] => {
  const entries: ToolShortcutEntry[] = [];
  // const { toolsData } = require('@/data/toolsData');
  
  Object.values(toolsData).forEach((tool: any) => {
    if (tool.shortcuts && Array.isArray(tool.shortcuts)) {
      tool.shortcuts.forEach((shortcut: any) => {
        entries.push({
          toolId: tool.id,
          action: shortcut.action,
          keys: shortcut.keys,
          context: shortcut.context,
          hasConflict: false,
        });
      });
    }
  });
  
  return entries;
};

const defaultToolShortcuts = initializeToolShortcuts();

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      tools: defaultTools,
      shortcuts: defaultShortcuts,
      toolShortcuts: defaultToolShortcuts,
      currentTheme: defaultTheme,
      savedProfiles: [],
      activePage: 'dashboard',
      searchQuery: '',
      notifications: defaultNotifications,
      settings: {
        startOnBoot: true,
        startMinimized: false,
        checkUpdates: true,
        language: 'English',
        animations: 'normal',
        hardwareAcceleration: true,
        debugMode: false,
        sendUsageData: false,
      },

      setActivePage: (page) => set({ activePage: page }),
      setSearchQuery: (query) => set({ searchQuery: query }),
      
      toggleTool: (toolId) =>
        set((state) => ({
          tools: state.tools.map((tool) =>
            tool.id === toolId
              ? { ...tool, enabled: !tool.enabled, status: !tool.enabled ? 'active' : 'inactive' }
              : tool
          ),
        })),

      updateShortcut: (shortcutId, keys) =>
        set((state) => {
          const keysString = keys.join(' + ');
          
          const hasConflict = state.shortcuts.some(
            (s) => s.id !== shortcutId && s.keys.join(' + ') === keysString
          );
          
          const updatedShortcuts = state.shortcuts.map((shortcut) =>
            shortcut.id === shortcutId 
              ? { ...shortcut, keys, hasConflict } 
              : {
                  ...shortcut,
                  hasConflict: shortcut.keys.join(' + ') === keysString ? true : shortcut.hasConflict
                }
          );
          
          const shortcut = state.shortcuts.find(s => s.id === shortcutId);
          const updatedTools = shortcut 
            ? state.tools.map(tool => 
                tool.id === shortcut.toolId 
                  ? { ...tool, shortcut: keysString }
                  : tool
              )
            : state.tools;
          
          return { shortcuts: updatedShortcuts, tools: updatedTools };
        }),

      updateToolShortcut: (toolId, keys) =>
        set((state) => {
          const keysString = keys.join(' + ');
          
          const updatedTools = state.tools.map(tool =>
            tool.id === toolId ? { ...tool, shortcut: keysString } : tool
          );
          
          const updatedShortcuts = state.shortcuts.map(shortcut =>
            shortcut.toolId === toolId ? { ...shortcut, keys } : shortcut
          );
          
          return { tools: updatedTools, shortcuts: updatedShortcuts };
        }),

      setTheme: (theme) =>
        set((state) => ({
          currentTheme: { ...state.currentTheme, ...theme, preset: 'custom' },
        })),

      applyThemePreset: (preset) =>
        set((state) => ({
          currentTheme: preset === 'custom' 
            ? { ...state.currentTheme, preset: 'custom' }
            : { ...defaultTheme, ...themePresets[preset], preset },
        })),

      resetToPreset: () =>
        set((state) => {
          const preset = state.currentTheme.preset;
          if (preset === 'custom') return state;
          return {
            currentTheme: { ...defaultTheme, ...themePresets[preset], preset },
          };
        }),

      resetAll: () =>
        set(() => ({
          currentTheme: defaultTheme,
        })),

      saveProfile: (name) =>
        set((state) => ({
          savedProfiles: [
            ...state.savedProfiles,
            {
              id: Date.now().toString(),
              name,
              theme: { ...state.currentTheme },
            },
          ],
        })),

      loadProfile: (id) =>
        set((state) => {
          const profile = state.savedProfiles.find((p) => p.id === id);
          if (!profile) return state;
          return { currentTheme: { ...profile.theme } };
        }),

      deleteProfile: (id) =>
        set((state) => ({
          savedProfiles: state.savedProfiles.filter((p) => p.id !== id),
        })),

      exportTheme: () => {
        const state = get();
        return JSON.stringify(state.currentTheme, null, 2);
      },

      importTheme: (json) => {
        try {
          const theme = JSON.parse(json) as Theme;
          set({ currentTheme: { ...theme, preset: 'custom' } });
          return true;
        } catch {
          return false;
        }
      },

      addNotification: (notification) =>
        set((state) => ({
          notifications: [
            {
              ...notification,
              id: Date.now().toString(),
              timestamp: new Date(),
              read: false,
            },
            ...state.notifications,
          ],
        })),

      markNotificationRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        })),

      markAllNotificationsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        })),

      clearNotifications: () => set({ notifications: [] }),

      updateSettings: (newSettings) =>
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        })),

      updateToolShortcutByAction: (toolId, action, keys) =>
        set((state) => {
          const keysString = keys.join(' + ');
          
          // Check for conflicts across all tool shortcuts
          const hasConflict = state.toolShortcuts.some(
            (s) => !(s.toolId === toolId && s.action === action) && s.keys.join(' + ') === keysString
          );
          
          const updatedToolShortcuts = state.toolShortcuts.map((shortcut) =>
            shortcut.toolId === toolId && shortcut.action === action
              ? { ...shortcut, keys, hasConflict }
              : {
                  ...shortcut,
                  hasConflict: shortcut.keys.join(' + ') === keysString ? true : shortcut.hasConflict
                }
          );
          
          return { toolShortcuts: updatedToolShortcuts };
        }),

      getToolShortcuts: (toolId) => {
        return get().toolShortcuts.filter((s) => s.toolId === toolId);
      },

      getAllShortcuts: () => {
        return get().toolShortcuts;
      },

      resetShortcuts: () => {
        set({ toolShortcuts: initializeToolShortcuts() });
      },
    }),
    {
      name: 'waytoys-storage',
      partialize: (state) => ({
        currentTheme: state.currentTheme,
        savedProfiles: state.savedProfiles,
        settings: state.settings,
        tools: state.tools,
        shortcuts: state.shortcuts,
        toolShortcuts: state.toolShortcuts,
      }),
    }
  )
);
