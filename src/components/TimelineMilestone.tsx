import { cn } from '@/lib/utils';
import { CheckCircle, Code, Users, Sparkles } from 'lucide-react';

type MilestoneType = 'task-attempted' | 'skill-used' | 'peer-confirmation';

interface TimelineMilestoneProps {
  type: MilestoneType;
  title: string;
  description: string;
  date: string;
  isLast?: boolean;
}

const typeConfig: Record<MilestoneType, { icon: typeof CheckCircle; color: string; bgColor: string }> = {
  'task-attempted': {
    icon: CheckCircle,
    color: 'text-success',
    bgColor: 'bg-success-soft',
  },
  'skill-used': {
    icon: Code,
    color: 'text-primary',
    bgColor: 'bg-brand-soft',
  },
  'peer-confirmation': {
    icon: Users,
    color: 'text-info',
    bgColor: 'bg-info-soft',
  },
};

export function TimelineMilestone({ type, title, description, date, isLast = false }: TimelineMilestoneProps) {
  const config = typeConfig[type];
  const Icon = config.icon;

  return (
    <div className="relative flex gap-4 pb-8 animate-fade-in">
      {/* Connector line */}
      {!isLast && (
        <div className="absolute left-5 top-10 bottom-0 w-px bg-border" />
      )}
      
      {/* Icon */}
      <div className={cn(
        'relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
        config.bgColor
      )}>
        <Icon className={cn('h-5 w-5', config.color)} />
      </div>
      
      {/* Content */}
      <div className="flex-1 pt-1">
        <div className="flex items-center justify-between gap-2 mb-1">
          <h4 className="text-sm font-semibold text-text-primary">{title}</h4>
          <span className="text-xs text-muted-foreground whitespace-nowrap">{date}</span>
        </div>
        <p className="text-sm text-text-secondary">{description}</p>
      </div>
    </div>
  );
}
