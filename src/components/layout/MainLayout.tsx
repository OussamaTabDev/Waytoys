import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { ReactNode } from 'react';
import { useAppStore } from '@/stores/appStore';
import { cn } from '@/lib/utils';

interface MainLayoutProps {
  children: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const { currentTheme } = useAppStore();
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

  const isBelow = sb.style === 'below-topbar';

  if (isBelow) {
    return (
      <div className="flex flex-col h-screen w-full overflow-hidden bg-background"
        style={{ borderRadius: `${currentTheme.windowCornerRadius ?? 0}px` }}
      >
        <TopBar />
        <div className={cn('flex flex-1 overflow-hidden', sb.position === 'right' && 'flex-row-reverse')}>
          <Sidebar />
          <main className="flex-1 overflow-y-auto" style={{ padding: 'var(--space-page)' }}>
            <div className="animate-fade-in">{children}</div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn('flex h-screen w-full overflow-hidden bg-background', sb.position === 'right' && 'flex-row-reverse')}
      style={{ borderRadius: `${currentTheme.windowCornerRadius ?? 0}px` }}
    >
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar />
        <main className="flex-1 overflow-y-auto" style={{ padding: 'var(--space-page)' }}>
          <div className="animate-fade-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
