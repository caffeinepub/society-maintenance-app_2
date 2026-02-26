import { type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  description?: string;
  accentClass?: string;
  iconBgClass?: string;
}

export default function StatCard({
  title,
  value,
  icon: Icon,
  description,
  accentClass = 'text-primary',
  iconBgClass = 'bg-primary/10',
}: StatCardProps) {
  return (
    <div className="bg-card rounded-xl shadow-card border border-border p-5 flex items-start gap-4 hover:shadow-card-hover transition-shadow duration-200 animate-fade-in">
      <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0', iconBgClass)}>
        <Icon className={cn('w-6 h-6', accentClass)} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <p className={cn('text-3xl font-display font-bold mt-0.5', accentClass)}>{value}</p>
        {description && (
          <p className="text-xs text-muted-foreground mt-1">{description}</p>
        )}
      </div>
    </div>
  );
}
