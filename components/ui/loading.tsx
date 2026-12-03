'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function LoadingSpinner({ size = 'md', className }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'h-4 w-4 border-2',
    md: 'h-8 w-8 border-2',
    lg: 'h-12 w-12 border-3',
  };

  return (
    <div
      className={cn(
        'rounded-full border-violet-500 border-t-transparent animate-spin',
        sizeClasses[size],
        className
      )}
    />
  );
}

export function LoadingDots({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center gap-1', className)}>
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="h-1.5 w-1.5 rounded-full bg-violet-400"
          animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
          transition={{
            duration: 1.4,
            repeat: Infinity,
            delay: i * 0.2,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-white/5 bg-midnight-800/40 p-6',
        className
      )}
    >
      <div className="space-y-3">
        <div className="h-4 w-3/4 rounded-lg bg-white/5 shimmer" />
        <div className="h-3 w-1/2 rounded-lg bg-white/5 shimmer" />
        <div className="h-20 w-full rounded-lg bg-white/5 shimmer" />
        <div className="flex gap-2">
          <div className="h-6 w-16 rounded-full bg-white/5 shimmer" />
          <div className="h-6 w-20 rounded-full bg-white/5 shimmer" />
        </div>
      </div>
    </div>
  );
}

interface SimulationLoadingProps {
  message?: string;
}

export function SimulationLoading({ message = 'Generating your alternate lives...' }: SimulationLoadingProps) {
  const steps = [
    'Analyzing your decision...',
    'Building alternate timelines...',
    'Crafting unique identities...',
    'Mapping life trajectories...',
    'Adding emotional depth...',
    'Finalizing your parallel lives...',
  ];

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] gap-8">
      {/* Orbital animation */}
      <div className="relative w-32 h-32">
        <div className="absolute inset-0 rounded-full border border-violet-500/20 animate-spin-slow" />
        <div className="absolute inset-4 rounded-full border border-cyan-500/20 animate-spin-slow" style={{ animationDirection: 'reverse', animationDuration: '5s' }} />
        <div className="absolute inset-8 rounded-full border border-violet-400/30" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 shadow-glow-violet animate-pulse" />
        </div>
        {/* Orbiting dots */}
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 rounded-full bg-violet-400"
            style={{
              top: '50%',
              left: '50%',
              marginTop: '-4px',
              marginLeft: '-4px',
            }}
            animate={{
              rotate: [0 + i * 120, 360 + i * 120],
              x: [60 * Math.cos((i * 120 * Math.PI) / 180), 60 * Math.cos(((360 + i * 120) * Math.PI) / 180)],
              y: [60 * Math.sin((i * 120 * Math.PI) / 180), 60 * Math.sin(((360 + i * 120) * Math.PI) / 180)],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'linear',
              delay: i * 0.3,
            }}
          />
        ))}
      </div>

      <div className="text-center space-y-3 max-w-sm">
        <motion.p
          className="text-white font-medium text-lg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {message}
        </motion.p>

        {/* Cycling steps */}
        <motion.div className="text-white/40 text-sm h-5">
          {steps.map((step, i) => (
            <motion.span
              key={step}
              className="absolute left-1/2 -translate-x-1/2"
              initial={{ opacity: 0, y: 10 }}
              animate={{
                opacity: [0, 1, 1, 0],
                y: [10, 0, 0, -10],
              }}
              transition={{
                duration: 2,
                delay: i * 1.5,
                times: [0, 0.1, 0.8, 1],
              }}
            >
              {step}
            </motion.span>
          ))}
        </motion.div>

        <LoadingDots className="justify-center mt-4" />
      </div>
    </div>
  );
}
