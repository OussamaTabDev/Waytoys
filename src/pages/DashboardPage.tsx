import { ToolCard } from '@/components/shared/ToolCard';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { useAppStore } from '@/stores/appStore';
import { CheckCircle2, AlertTriangle, Zap, Shield } from 'lucide-react';

export function DashboardPage() {
  const { tools, shortcuts } = useAppStore();
  
  const enabledCount = tools.filter((t) => t.enabled).length;
  const conflictCount = shortcuts.filter((s) => s.hasConflict).length;
  const activeCount = tools.filter((t) => t.status === 'active').length;

  const stats = [
    { 
      label: 'Active Tools', 
      value: activeCount, 
      total: tools.length,
      icon: Zap,
      color: 'text-primary bg-primary/10'
    },
    { 
      label: 'Enabled', 
      value: enabledCount, 
      total: tools.length,
      icon: CheckCircle2,
      color: 'text-success bg-success/10'
    },
    { 
      label: 'Shortcuts', 
      value: shortcuts.length - conflictCount, 
      total: shortcuts.length,
      icon: Shield,
      color: conflictCount > 0 ? 'text-warning bg-warning/10' : 'text-success bg-success/10'
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Welcome back</h1>
          <p className="text-muted-foreground mt-1">
            Manage your productivity tools and shortcuts
          </p>
        </div>
        {conflictCount > 0 && (
          <StatusBadge status="warning" label={`${conflictCount} shortcut conflict${conflictCount > 1 ? 's' : ''}`} />
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="tool-card">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {stat.value}
                    <span className="text-sm font-normal text-muted-foreground">/{stat.total}</span>
                  </p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Warnings */}
      {conflictCount > 0 && (
        <div className="p-4 rounded-xl bg-warning/10 border border-warning/20 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-warning">Shortcut Conflict Detected</p>
            <p className="text-sm text-warning/80 mt-0.5">
              Some keyboard shortcuts are conflicting with system or other app shortcuts. 
              Visit the Shortcuts page to resolve.
            </p>
          </div>
        </div>
      )}

      {/* Tools Grid - Grouped by Category */}
      <div className="space-y-6">
        {/* Productivity */}
        <div>
          <h2 className="section-title mb-3">Productivity</h2>
          <div className="grid grid-cols-2 gap-3">
            {tools.filter(t => t.category === 'productivity').map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        </div>

        {/* Utilities */}
        <div>
          <h2 className="section-title mb-3">Utilities</h2>
          <div className="grid grid-cols-2 gap-3">
            {tools.filter(t => t.category === 'utility').map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        </div>

        {/* System */}
        <div>
          <h2 className="section-title mb-3">System & Input</h2>
          <div className="grid grid-cols-2 gap-3">
            {tools.filter(t => t.category === 'system').map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
