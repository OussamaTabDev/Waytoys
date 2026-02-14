import { useState, useCallback } from 'react';
import { ShortcutBadge } from './ShortcutBadge';
import { useShortcutEditor } from '@/hooks/useShortcutEditor';
import { cn } from '@/lib/utils';
import { Edit2 } from 'lucide-react';

interface EditableShortcutProps {
  keys: string[];
  onSave: (keys: string[]) => void;
  hasConflict?: boolean;
  size?: 'sm' | 'md';
  className?: string;
  showEditIcon?: boolean;
}

export function EditableShortcut({ 
  keys, 
  onSave, 
  hasConflict = false, 
  size = 'md',
  className,
  showEditIcon = false,
}: EditableShortcutProps) {
  const [isEditing, setIsEditing] = useState(false);

  const handleSave = useCallback((newKeys: string[]) => {
    onSave(newKeys);
    setIsEditing(false);
  }, [onSave]);

  const handleCancel = useCallback(() => {
    setIsEditing(false);
  }, []);

  const { pressedKeys } = useShortcutEditor({
    isEditing,
    onSave: handleSave,
    onCancel: handleCancel,
  });

  return (
    <button
      onClick={() => setIsEditing(!isEditing)}
      className={cn(
        'group flex items-center gap-2 px-3 py-2 rounded-lg transition-all',
        isEditing
          ? 'bg-primary/10 ring-2 ring-primary'
          : 'hover:bg-muted',
        className
      )}
    >
      {isEditing ? (
        pressedKeys.length > 0 ? (
          <ShortcutBadge keys={pressedKeys} size={size} />
        ) : (
          <span className="text-sm text-primary font-medium animate-pulse">Press keys...</span>
        )
      ) : (
        <>
          <ShortcutBadge keys={keys} hasConflict={hasConflict} size={size} />
          {showEditIcon && (
            <Edit2 className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
          )}
        </>
      )}
    </button>
  );
}
