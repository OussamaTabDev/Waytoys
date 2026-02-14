import { cn } from '@/lib/utils';

interface ShortcutBadgeProps {
  keys: string[];
  hasConflict?: boolean;
  size?: 'sm' | 'md';
}

export function ShortcutBadge({ keys, hasConflict = false, size = 'md' }: ShortcutBadgeProps) {
  return (
    <div className={cn(
      'inline-flex items-center gap-1',
      hasConflict && 'animate-pulse'
    )}>
      {keys.map((key, i) => (
        <span key={i} className="flex items-center">
          <kbd className={cn(
            'shortcut-key',
            hasConflict && 'border-destructive text-destructive bg-destructive/10',
            size === 'sm' && 'text-[10px] px-1.5 py-0.5 min-w-[22px]'
          )}>
            {key}
          </kbd>
          {i < keys.length - 1 && (
            <span className="text-muted-foreground mx-0.5 text-xs">+</span>
          )}
        </span>
      ))}
    </div>
  );
}
