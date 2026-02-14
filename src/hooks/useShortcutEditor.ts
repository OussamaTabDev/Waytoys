import { useEffect, useCallback, useState } from 'react';

interface UseShortcutEditorProps {
  isEditing: boolean;
  onSave: (keys: string[]) => void;
  onCancel: () => void;
}

const KEY_MAP: Record<string, string> = {
  Control: 'Ctrl',
  Meta: 'Super',
  Alt: 'Alt',
  Shift: 'Shift',
};

export function useShortcutEditor({ isEditing, onSave, onCancel }: UseShortcutEditorProps) {
  const [pressedKeys, setPressedKeys] = useState<string[]>([]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // Escape to cancel
    if (e.key === 'Escape') {
      onCancel();
      return;
    }

    const modifiers: string[] = [];
    
    if (e.ctrlKey) modifiers.push('Ctrl');
    if (e.altKey) modifiers.push('Alt');
    if (e.metaKey) modifiers.push('Super');
    if (e.shiftKey) modifiers.push('Shift');

    // Get the actual key (not modifier)
    let key = e.key;
    
    // Skip if only modifiers are pressed
    if (['Control', 'Alt', 'Meta', 'Shift'].includes(key)) {
      setPressedKeys(modifiers);
      return;
    }

    // Format special keys
    if (key === ' ') key = 'Space';
    else if (key === 'ArrowUp') key = '↑';
    else if (key === 'ArrowDown') key = '↓';
    else if (key === 'ArrowLeft') key = '←';
    else if (key === 'ArrowRight') key = '→';
    else if (key.length === 1) key = key.toUpperCase();

    const finalKeys = [...modifiers, key];
    
    // Must have at least one modifier + one key
    if (modifiers.length > 0 && !['Control', 'Alt', 'Meta', 'Shift'].includes(e.key)) {
      onSave(finalKeys);
    } else {
      setPressedKeys(finalKeys);
    }
  }, [onSave, onCancel]);

  const handleKeyUp = useCallback(() => {
    // Clear pressed keys when all keys are released
    setPressedKeys([]);
  }, []);

  useEffect(() => {
    if (!isEditing) {
      setPressedKeys([]);
      return;
    }

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isEditing, handleKeyDown, handleKeyUp]);

  return { pressedKeys };
}