import { MainLayout } from '@/components/layout/MainLayout';
import { useAppStore } from '@/stores/appStore';
import { DashboardPage } from '@/pages/DashboardPage';
import { ClipboardEmojiPopup } from '@/components/shared/ClipboardEmojiPopup';
import { ColorPickerPopupButton } from '@/components/shared/ColorPickerPopupButton';
import { ShortcutsPage } from '@/pages/ShortcutsPage';
import { ThemesPage } from '@/pages/ThemesPage';
import { PluginsPage } from '@/pages/PluginsPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { ToolPage } from '@/pages/ToolPage';

// Tool IDs that have dedicated pages
const toolPages = [
  'launcher',
  'command-palette',
  'advanced-paste',
  'clipboard-history',
  'emoji-picker',
  'workspaces',
  'fancy-zones',
  'always-on-top',
  'color-picker',
  'screenshot-tool',
  'screen-ruler',
  'text-extractor',
  'shortcut-guide',
  'zoomit',
  'peek',
  'image-resizer',
  'power-rename',
  'file-locksmith',
  'keyboard-manager',
  'mouse-utilities',
  'quick-accent',
  'awake',
  'video-conference',
  'hosts-editor',
  'env-variables',
  'registry-preview',
];

const Index = () => {
  const { activePage } = useAppStore();

  const renderPage = () => {
    // Settings pages
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'shortcuts':
        return <ShortcutsPage />;
      case 'themes':
        return <ThemesPage />;
      case 'plugins':
        return <PluginsPage />;
      case 'settings':
        return <SettingsPage />;
    }

    // Tool pages - use generic ToolPage component
    if (toolPages.includes(activePage)) {
      return <ToolPage toolId={activePage} />;
    }

    // Default
    return <DashboardPage />;
  };

  return (
    <MainLayout>
      {renderPage()}
      <ClipboardEmojiPopup />
      <ColorPickerPopupButton />
    </MainLayout>
  );
};

export default Index;