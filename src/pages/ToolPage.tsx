import { useCallback } from 'react';
import { useAppStore } from '@/stores/appStore';
import { Switch } from '@/components/ui/switch';
import { EditableShortcut } from '@/components/shared/EditableShortcut';
import { getToolData } from '@/data/toolsData';
import { 
  Rocket, Layout, Pipette, ScanText, ImageDown, Video, Coffee, Pin, 
  Terminal, ClipboardPaste, LayoutGrid, Ruler, HelpCircle, ZoomIn,
  Eye, FileEdit, Lock, Keyboard, Mouse, Languages, FileCode, Variable, Database,
  Settings, AlertTriangle, Info, Shield, Lightbulb, Users, Link, Cpu,
  MonitorSmartphone, FilePlus, Sun, Crop, FileSearch
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Slider } from '@/components/ui/slider';

import { Clipboard, Smile, Camera } from 'lucide-react';

const iconMap: Record<string, React.ElementType> = {
  Rocket, Layout, Pipette, ScanText, ImageDown, Video, Coffee, Pin,
  Terminal, ClipboardPaste, LayoutGrid, Ruler, HelpCircle, ZoomIn,
  Eye, FileEdit, Lock, Keyboard, Mouse, Languages, FileCode, Variable, Database,
  MonitorSmartphone, FilePlus, Sun, Crop, FileSearch,
  Clipboard, Smile, Camera,
};

interface ToolPageProps {
  toolId: string;
}

export function ToolPage({ toolId }: ToolPageProps) {
  const { tools, toggleTool, toolShortcuts, updateToolShortcutByAction } = useAppStore();
  const tool = tools.find((t) => t.id === toolId);
  const data = getToolData(toolId);
  
  // Get shortcuts for this tool from the store (allows persistence of edits)
  const currentShortcuts = toolShortcuts.filter((s) => s.toolId === toolId);
  
  const handleShortcutSave = useCallback((action: string, keys: string[]) => {
    updateToolShortcutByAction(toolId, action, keys);
  }, [toolId, updateToolShortcutByAction]);
  
  if (!tool || !data) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Tool not found</p>
      </div>
    );
  }

  const Icon = iconMap[data.uiIntegration.suggestedIcon] || iconMap[tool.icon] || Settings;

  return (
    <div className="space-y-8 pb-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div className={cn(
            "w-14 h-14 rounded-xl flex items-center justify-center",
            tool.enabled ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
          )}>
            <Icon className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">{data.name}</h1>
            <p className="text-muted-foreground">{data.tagline}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-muted text-muted-foreground capitalize">
                {data.category.replace('-', ' ')}
              </span>
              <span className={cn(
                "px-2 py-0.5 text-xs font-medium rounded-full",
                data.status === 'active' ? "bg-green-500/10 text-green-500" :
                data.status === 'experimental' ? "bg-yellow-500/10 text-yellow-500" :
                "bg-muted text-muted-foreground"
              )}>
                {data.status}
              </span>
            </div>
          </div>
        </div>
        <Switch 
          checked={tool.enabled} 
          onCheckedChange={() => toggleTool(tool.id)}
          className="data-[state=checked]:bg-primary"
        />
      </div>

      {/* Admin Warning */}
      {data.permissions.requiresAdmin && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
          <AlertTriangle className="w-5 h-5 text-yellow-500 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-medium text-yellow-500">Administrator Required</h4>
            <p className="text-sm text-yellow-500/80">{data.permissions.adminReason || 'This tool requires administrator privileges for full functionality.'}</p>
          </div>
        </div>
      )}

      {/* Description */}
      <div className="tool-card space-y-3">
        <h3 className="font-semibold text-foreground flex items-center gap-2">
          <Info className="w-4 h-4" /> About
        </h3>
        <p className="text-sm text-muted-foreground">{data.description}</p>
        <div className="pt-2 space-y-2">
          <p className="text-sm"><span className="font-medium text-foreground">Problem Solved:</span> <span className="text-muted-foreground">{data.problemSolved}</span></p>
          <p className="text-sm"><span className="font-medium text-foreground">OS Integration:</span> <span className="text-muted-foreground">{data.osIntegration}</span></p>
        </div>
      </div>

      {/* Shortcuts */}
      {data.shortcuts.length > 0 && (
        <div className="space-y-4">
          <h2 className="section-title flex items-center gap-2">
            <Keyboard className="w-4 h-4" /> Keyboard Shortcuts
            <span className="text-xs text-muted-foreground font-normal ml-auto">Click to edit</span>
          </h2>
          <div className="tool-card divide-y divide-border">
            {data.shortcuts.map((shortcut, idx) => {
              const currentShortcut = currentShortcuts.find((s) => s.action === shortcut.action);
              const displayKeys = currentShortcut?.keys || shortcut.keys;
              const hasConflict = currentShortcut?.hasConflict || false;
              
              return (
                <div key={idx} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                  <div>
                    <p className="font-medium text-foreground">{shortcut.action}</p>
                    {shortcut.context && (
                      <p className="text-xs text-muted-foreground">{shortcut.context}</p>
                    )}
                  </div>
                  <EditableShortcut 
                    keys={displayKeys}
                    hasConflict={hasConflict}
                    onSave={(keys) => handleShortcutSave(shortcut.action, keys)}
                    showEditIcon
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Features */}
      <div className="space-y-4">
        <h2 className="section-title flex items-center gap-2">
          <Lightbulb className="w-4 h-4" /> Features
        </h2>
        <div className="tool-card">
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {data.features.map((feature, idx) => (
              <li key={idx} className="flex items-start gap-2 text-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                <span className="text-muted-foreground">{feature}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Settings */}
      {data.settings.length > 0 && (
        <div className="space-y-4">
          <h2 className="section-title flex items-center gap-2">
            <Settings className="w-4 h-4" /> Settings & Parameters
          </h2>
          <div className="tool-card divide-y divide-border">
            {data.settings.map((setting) => (
              <div key={setting.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium text-foreground">{setting.name}</h4>
                      <span className={cn(
                        "px-1.5 py-0.5 text-[10px] rounded uppercase font-medium",
                        setting.userLevel === 'admin' ? "bg-red-500/10 text-red-500" :
                        setting.userLevel === 'power' ? "bg-orange-500/10 text-orange-500" :
                        "bg-muted text-muted-foreground"
                      )}>
                        {setting.userLevel}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">{setting.description}</p>
                    <p className="text-xs text-muted-foreground/70 mt-1">{setting.behavior}</p>
                    {setting.warning && (
                      <p className="text-xs text-yellow-500 mt-1 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> {setting.warning}
                      </p>
                    )}
                  </div>
                  <div className="shrink-0">
                    {setting.type === 'toggle' && (
                      <Switch defaultChecked={setting.defaultValue as boolean} className="data-[state=checked]:bg-primary" />
                    )}
                    {setting.type === 'select' && setting.allowedValues && (
                      <select className="px-3 py-1.5 rounded-lg bg-muted border-0 text-sm text-foreground" defaultValue={setting.defaultValue as string}>
                        {setting.allowedValues.map(opt => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    )}
                    {setting.type === 'slider' && setting.range && (
                      <div className="w-32">
                        <Slider defaultValue={[setting.defaultValue as number]} min={setting.range.min} max={setting.range.max} step={setting.range.step} />
                      </div>
                    )}
                    {setting.type === 'number' && setting.range && (
                      <input type="number" className="w-20 px-3 py-1.5 rounded-lg bg-muted border-0 text-sm text-foreground" defaultValue={setting.defaultValue as number} min={setting.range.min} max={setting.range.max} />
                    )}
                    {setting.type === 'color' && (
                      <input type="color" className="w-10 h-8 rounded cursor-pointer" defaultValue={setting.defaultValue as string} />
                    )}
                    {setting.type === 'text' && (
                      <input type="text" className="w-40 px-3 py-1.5 rounded-lg bg-muted border-0 text-sm text-foreground" defaultValue={setting.defaultValue as string} placeholder="Enter value..." />
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Advanced Behavior */}
      <div className="space-y-4">
        <h2 className="section-title flex items-center gap-2">
          <Cpu className="w-4 h-4" /> Advanced Behavior & Edge Cases
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {data.advancedBehavior.performanceNotes && data.advancedBehavior.performanceNotes.length > 0 && (
            <div className="tool-card">
              <h4 className="font-medium text-foreground mb-2">Performance</h4>
              <ul className="space-y-1">
                {data.advancedBehavior.performanceNotes.map((note, idx) => (
                  <li key={idx} className="text-xs text-muted-foreground flex items-start gap-1.5">
                    <span className="w-1 h-1 rounded-full bg-muted-foreground mt-1.5 shrink-0" />
                    {note}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {data.advancedBehavior.limitations && data.advancedBehavior.limitations.length > 0 && (
            <div className="tool-card">
              <h4 className="font-medium text-foreground mb-2">Limitations</h4>
              <ul className="space-y-1">
                {data.advancedBehavior.limitations.map((item, idx) => (
                  <li key={idx} className="text-xs text-muted-foreground flex items-start gap-1.5">
                    <span className="w-1 h-1 rounded-full bg-muted-foreground mt-1.5 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {data.advancedBehavior.windowsConflicts && data.advancedBehavior.windowsConflicts.length > 0 && (
            <div className="tool-card">
              <h4 className="font-medium text-foreground mb-2">System Conflicts</h4>
              <ul className="space-y-1">
                {data.advancedBehavior.windowsConflicts.map((item, idx) => (
                  <li key={idx} className="text-xs text-muted-foreground flex items-start gap-1.5">
                    <span className="w-1 h-1 rounded-full bg-yellow-500 mt-1.5 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {data.advancedBehavior.securityNotes && data.advancedBehavior.securityNotes.length > 0 && (
            <div className="tool-card">
              <h4 className="font-medium text-foreground mb-2">Security</h4>
              <ul className="space-y-1">
                {data.advancedBehavior.securityNotes.map((item, idx) => (
                  <li key={idx} className="text-xs text-muted-foreground flex items-start gap-1.5">
                    <Shield className="w-3 h-3 text-green-500 mt-0.5 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Permissions */}
      <div className="space-y-4">
        <h2 className="section-title flex items-center gap-2">
          <Shield className="w-4 h-4" /> Permissions & System Access
        </h2>
        <div className="tool-card">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-muted-foreground">Admin Required</p>
              <p className={cn("font-medium", data.permissions.requiresAdmin ? "text-yellow-500" : "text-green-500")}>
                {data.permissions.requiresAdmin ? 'Yes' : 'No'}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Background Service</p>
              <p className="font-medium text-foreground">{data.permissions.requiresBackgroundService ? 'Yes' : 'No'}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">System Access</p>
              <p className={cn("font-medium capitalize",
                data.permissions.systemAccessLevel === 'high' ? "text-red-500" :
                data.permissions.systemAccessLevel === 'medium' ? "text-yellow-500" :
                "text-green-500"
              )}>{data.permissions.systemAccessLevel}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Components</p>
              <p className="font-medium text-foreground text-xs">{data.permissions.affectedComponents?.join(', ') || 'None'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Usage Examples */}
      <div className="space-y-4">
        <h2 className="section-title flex items-center gap-2">
          <Users className="w-4 h-4" /> Real-World Usage Examples
        </h2>
        <div className="grid gap-3 md:grid-cols-2">
          {data.usageExamples.map((example, idx) => (
            <div key={idx} className="tool-card">
              <p className="text-xs font-medium text-primary mb-1">{example.persona}</p>
              <p className="text-sm text-muted-foreground">{example.scenario}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Related Tools */}
      {data.relatedTools.length > 0 && (
        <div className="space-y-4">
          <h2 className="section-title flex items-center gap-2">
            <Link className="w-4 h-4" /> Related Tools
          </h2>
          <div className="flex flex-wrap gap-2">
            {data.relatedTools.map((relatedId) => {
              const related = getToolData(relatedId);
              return related ? (
                <button
                  key={relatedId}
                  className="px-3 py-1.5 rounded-lg bg-muted text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors"
                >
                  {related.name}
                </button>
              ) : null;
            })}
          </div>
        </div>
      )}
    </div>
  );
}
