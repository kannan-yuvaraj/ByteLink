import { cn } from '@/lib/utils';

interface SkillChipProps {
  skill: string;
  selected?: boolean;
  onClick?: () => void;
  size?: 'sm' | 'md';
}

export function SkillChip({ skill, selected = false, onClick, size = 'md' }: SkillChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex items-center rounded-full border font-medium transition-all duration-150',
        size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-sm',
        selected
          ? 'border-primary bg-primary text-primary-foreground shadow-sm'
          : 'border-border bg-card text-text-secondary hover:border-primary/50 hover:bg-brand-soft hover:text-primary',
        onClick && 'cursor-pointer'
      )}
    >
      {skill}
    </button>
  );
}
