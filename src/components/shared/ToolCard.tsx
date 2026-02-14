import { 
  Rocket, 
  Layout, 
  Pipette, 
  ScanText, 
  ImageDown,
  Video,
  Coffee,
  Pin,
  Terminal,
  ClipboardPaste,
  LayoutGrid,
  Ruler,
  HelpCircle,
  ZoomIn,
  Eye,
  FileEdit,
  Lock,
  Keyboard,
  Mouse,
  Languages,
  FileCode,
  Variable,
  Database,
  LucideIcon
} from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Tool, useAppStore } from '@/stores/appStore';
import { cn } from '@/lib/utils';

const iconMap: Record<string, LucideIcon> = {
  Rocket,
  Layout,
  Pipette,
  ScanText,
  ImageDown,
  Video,
  Coffee,
  Pin,
  Terminal,
  ClipboardPaste,
  LayoutGrid,
  Ruler,
  HelpCircle,
  ZoomIn,
  Eye,
  FileEdit,
  Lock,
  Keyboard,
  Mouse,
  Languages,
  FileCode,
  Variable,
  Database,
};

interface ToolCardProps {
  tool: Tool;
}

export function ToolCard({ tool }: ToolCardProps) {
  const { toggleTool, setActivePage } = useAppStore();
  const Icon = iconMap[tool.icon] || Rocket;

  return (
    <div className="tool-card group cursor-pointer" onClick={() => setActivePage(tool.id)}>
      {/* Glow effect */}
      <div className={cn(
        'absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500',
        tool.enabled && 'bg-gradient-to-br from-primary/5 to-transparent'
      )} />

      <div className="relative flex items-start justify-between">
        <div className="flex items-start gap-3">
          <div className={cn(
            'w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-300',
            tool.enabled 
              ? 'bg-primary/10 text-primary' 
              : 'bg-muted text-muted-foreground'
          )}>
            <Icon className="w-5 h-5" />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-medium text-sm text-foreground">{tool.name}</h3>
              <span className={cn(
                'status-dot',
                tool.status === 'active' && 'status-dot-active',
                tool.status === 'inactive' && 'status-dot-inactive',
                tool.status === 'error' && 'status-dot-error'
              )} />
            </div>
            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{tool.description}</p>
            
            <div className="flex items-center gap-1 mt-2 flex-wrap">
              {tool.shortcut.split(' + ').slice(0, 3).map((key, i) => (
                <span key={i} className="shortcut-key text-[10px] px-1.5 py-0.5 min-w-0">{key}</span>
              ))}
              {tool.shortcut.split(' + ').length > 3 && (
                <span className="text-xs text-muted-foreground">...</span>
              )}
            </div>
          </div>
        </div>

        <Switch
          checked={tool.enabled}
          onCheckedChange={() => toggleTool(tool.id)}
          onClick={(e) => e.stopPropagation()}
          className="data-[state=checked]:bg-primary flex-shrink-0"
        />
      </div>
    </div>
  );
}