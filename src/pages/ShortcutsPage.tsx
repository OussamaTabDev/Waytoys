import { useState, useCallback, useMemo } from 'react';
import { EditableShortcut } from '@/components/shared/EditableShortcut';
import { useAppStore } from '@/stores/appStore';
import { getToolData, getAllTools } from '@/data/toolsData';
import { AlertTriangle, RotateCcw, Search, Filter } from 'lucide-react';
import { cn } from '@/lib/utils';

type CategoryFilter = 'all' | 'productivity' | 'window-management' | 'utilities' | 'files' | 'input' | 'system' | 'developer';

export function ShortcutsPage() {
  const { toolShortcuts, updateToolShortcutByAction, resetShortcuts, tools } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');

  const getToolName = (toolId: string) => {
    const data = getToolData(toolId);
    return data?.name || tools.find((t) => t.id === toolId)?.name || toolId;
  };

  const getToolCategory = (toolId: string) => {
    const data = getToolData(toolId);
    return data?.category || 'utilities';
  };

  const handleSave = useCallback((toolId: string, action: string, keys: string[]) => {
    updateToolShortcutByAction(toolId, action, keys);
  }, [updateToolShortcutByAction]);

  const handleResetAll = () => {
    resetShortcuts();
  };

  const filteredShortcuts = useMemo(() => {
    return toolShortcuts.filter((s) => {
      const toolName = getToolName(s.toolId).toLowerCase();
      const category = getToolCategory(s.toolId);
      
      const matchesSearch = 
        s.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
        toolName.includes(searchQuery.toLowerCase()) ||
        s.keys.some((k) => k.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchesCategory = categoryFilter === 'all' || category === categoryFilter;
      
      return matchesSearch && matchesCategory;
    });
  }, [toolShortcuts, searchQuery, categoryFilter]);

  // Group shortcuts by tool
  const groupedShortcuts = useMemo(() => {
    const groups: Record<string, typeof filteredShortcuts> = {};
    filteredShortcuts.forEach((s) => {
      if (!groups[s.toolId]) {
        groups[s.toolId] = [];
      }
      groups[s.toolId].push(s);
    });
    return groups;
  }, [filteredShortcuts]);

  const conflictCount = toolShortcuts.filter((s) => s.hasConflict).length;
  
  const categories: { value: CategoryFilter; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'productivity', label: 'Productivity' },
    { value: 'window-management', label: 'Windows' },
    { value: 'utilities', label: 'Utilities' },
    { value: 'files', label: 'Files' },
    { value: 'input', label: 'Input' },
    { value: 'system', label: 'System' },
    { value: 'developer', label: 'Developer' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Keyboard Shortcuts</h1>
          <p className="text-muted-foreground mt-1">
            Manage and customize all {toolShortcuts.length} keyboard shortcuts
          </p>
        </div>
        <button 
          onClick={handleResetAll}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          Reset All
        </button>
      </div>

      {/* Conflict Warning */}
      {conflictCount > 0 && (
        <div className="p-4 rounded-xl bg-warning/10 border border-warning/20 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-warning">
              {conflictCount} Shortcut Conflict{conflictCount > 1 ? 's' : ''} Detected
            </p>
            <p className="text-sm text-warning/80 mt-0.5">
              These shortcuts may conflict with other shortcuts. 
              Click on a shortcut to change it.
            </p>
          </div>
        </div>
      )}

      {/* Search and Filter */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search shortcuts by action, tool, or keys..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-field pl-12 w-full"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as CategoryFilter)}
            className="px-3 py-2 rounded-lg bg-muted border-0 text-sm text-foreground"
          >
            {categories.map((cat) => (
              <option key={cat.value} value={cat.value}>{cat.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Stats */}
      <div className="flex gap-4 text-sm text-muted-foreground">
        <span>{Object.keys(groupedShortcuts).length} tools</span>
        <span>•</span>
        <span>{filteredShortcuts.length} shortcuts</span>
        {conflictCount > 0 && (
          <>
            <span>•</span>
            <span className="text-destructive">{conflictCount} conflicts</span>
          </>
        )}
      </div>

      {/* Shortcuts List - Grouped by Tool */}
      <div className="space-y-6">
        {Object.entries(groupedShortcuts).map(([toolId, shortcuts]) => (
          <div key={toolId} className="tool-card">
            <div className="flex items-center gap-3 pb-3 border-b border-border mb-3">
              <h3 className="font-semibold text-foreground">{getToolName(toolId)}</h3>
              <span className="px-2 py-0.5 text-[10px] uppercase tracking-wide rounded bg-muted text-muted-foreground">
                {getToolCategory(toolId).replace('-', ' ')}
              </span>
            </div>
            <div className="divide-y divide-border">
              {shortcuts.map((shortcut, idx) => (
                <div
                  key={`${shortcut.toolId}-${shortcut.action}-${idx}`}
                  className={cn(
                    'flex items-center justify-between py-3 first:pt-0 last:pb-0',
                    shortcut.hasConflict && 'animate-pulse'
                  )}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-foreground">{shortcut.action}</p>
                      {shortcut.hasConflict && (
                        <span className="px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide rounded bg-destructive/10 text-destructive border border-destructive/20">
                          Conflict
                        </span>
                      )}
                    </div>
                    {shortcut.context && (
                      <p className="text-xs text-muted-foreground">{shortcut.context}</p>
                    )}
                  </div>

                  <EditableShortcut
                    keys={shortcut.keys}
                    hasConflict={shortcut.hasConflict}
                    onSave={(keys) => handleSave(shortcut.toolId, shortcut.action, keys)}
                    showEditIcon
                  />
                </div>
              ))}
            </div>
          </div>
        ))}

        {Object.keys(groupedShortcuts).length === 0 && (
          <div className="py-12 text-center tool-card">
            <p className="text-muted-foreground">No shortcuts found matching your search</p>
          </div>
        )}
      </div>

      {/* Tips */}
      <div className="p-4 rounded-xl bg-muted/30 border border-border">
        <h3 className="font-medium text-foreground mb-2">Tips</h3>
        <ul className="text-sm text-muted-foreground space-y-1">
          <li>• Click on any shortcut to edit it, then press your new key combination</li>
          <li>• Use modifier keys like Ctrl, Alt, Super (Win), or Shift for shortcuts</li>
          <li>• Press Escape to cancel editing</li>
          <li>• Conflicting shortcuts are highlighted in red</li>
          <li>• Shortcuts can also be edited from individual tool pages</li>
        </ul>
      </div>
    </div>
  );
}