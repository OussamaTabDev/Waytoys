import { cn } from '@/lib/utils';
import { CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';

type Status = 'success' | 'error' | 'warning' | 'info';

interface StatusBadgeProps {
  status: Status;
  label: string;
}

const statusConfig: Record<Status, { icon: typeof CheckCircle2; className: string }> = {
  success: {
    icon: CheckCircle2,
    className: 'bg-success/10 text-success border-success/20',
  },
  error: {
    icon: XCircle,
    className: 'bg-destructive/10 text-destructive border-destructive/20',
  },
  warning: {
    icon: AlertTriangle,
    className: 'bg-warning/10 text-warning border-warning/20',
  },
  info: {
    icon: CheckCircle2,
    className: 'bg-primary/10 text-primary border-primary/20',
  },
};

export function StatusBadge({ status, label }: StatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <div className={cn(
      'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border',
      config.className
    )}>
      <Icon className="w-3.5 h-3.5" />
      {label}
    </div>
  );
}
