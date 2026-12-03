import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-violet-500/20 text-violet-300 border-violet-500/30',
        violet: 'bg-violet-500/20 text-violet-300 border-violet-500/30',
        cyan: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
        emerald: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
        rose: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
        amber: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
        indigo: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
        ghost: 'bg-white/5 text-white/60 border-white/10',
        outline: 'border-white/20 text-white/60 bg-transparent',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
