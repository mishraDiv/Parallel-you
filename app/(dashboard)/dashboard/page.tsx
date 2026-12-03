'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Zap,
  GitBranch,
  MessageSquare,
  BookOpen,
  Clock,
  Bookmark,
  Plus,
  ArrowRight,
  TrendingUp,
  Sparkles,
  ChevronRight,
  Star,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { SkeletonCard } from '@/components/ui/loading';
import { formatRelativeTime, truncate } from '@/lib/utils';
import { DEMO_SIMULATIONS, DEMO_WHAT_IF_SUGGESTIONS } from '@/lib/demo-data';

function WelcomeBanner({ name }: { name: string }) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-900/40 to-midnight-800/60 border border-violet-500/20 p-8">
      <div className="absolute top-0 right-0 w-64 h-64 bg-violet-600/10 rounded-full blur-[80px]" />
      <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-cyan-600/8 rounded-full blur-[60px]" />

      <div className="relative">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
              {greeting}, {name} 👋
            </h1>
            <p className="text-white/50 text-sm md:text-base max-w-lg">
              Which version of yourself will you explore today? Your alternate lives are waiting.
            </p>
          </div>
          <div className="hidden md:block">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-600 flex items-center justify-center shadow-glow-violet">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/simulate">
            <Button className="group">
              <Zap className="w-4 h-4" />
              New Simulation
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
          <Link href="/multiverse">
            <Button variant="secondary">
              <GitBranch className="w-4 h-4" />
              Multiverse Map
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

function QuickStats() {
  const stats = [
    { label: 'Simulations', value: '3', icon: Zap, color: 'violet' },
    { label: 'Timelines', value: '9', icon: GitBranch, color: 'cyan' },
    { label: 'Conversations', value: '5', icon: MessageSquare, color: 'emerald' },
    { label: 'Diary Entries', value: '12', icon: BookOpen, color: 'rose' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map((stat, i) => {
        const Icon = stat.icon;
        const colorClasses: Record<string, string> = {
          violet: 'text-violet-400 bg-violet-500/15',
          cyan: 'text-cyan-400 bg-cyan-500/15',
          emerald: 'text-emerald-400 bg-emerald-500/15',
          rose: 'text-rose-400 bg-rose-500/15',
        };
        return (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.08 }}
            className="card-dark p-5"
          >
            <div className={`inline-flex p-2 rounded-lg ${colorClasses[stat.color]} mb-3`}>
              <Icon className="w-4 h-4" />
            </div>
            <div className="text-2xl font-bold text-white mb-0.5">{stat.value}</div>
            <div className="text-white/40 text-xs">{stat.label}</div>
          </motion.div>
        );
      })}
    </div>
  );
}

function RecentSimulations({ simulations }: { simulations: typeof DEMO_SIMULATIONS }) {
  if (simulations.length === 0) {
    return (
      <div className="card-dark p-10 text-center">
        <div className="w-16 h-16 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mx-auto mb-4">
          <Zap className="w-8 h-8 text-violet-400" />
        </div>
        <h3 className="text-white font-semibold mb-2">No simulations yet</h3>
        <p className="text-white/40 text-sm mb-6 max-w-xs mx-auto">
          Your first simulation is waiting. Ask any "what if" question to begin.
        </p>
        <Link href="/simulate">
          <Button>
            <Plus className="w-4 h-4" />
            Create First Simulation
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {simulations.map((sim, i) => (
        <motion.div
          key={sim.id}
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 + i * 0.08 }}
        >
          <Link href={`/simulation/${sim.id}`}>
            <div className="card-dark p-5 card-hover group">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium text-sm leading-snug mb-1 group-hover:text-violet-300 transition-colors">
                    &ldquo;{truncate(sim.question, 80)}&rdquo;
                  </p>
                  <div className="flex items-center gap-3 text-xs text-white/30">
                    <span className="flex items-center gap-1">
                      <GitBranch className="w-3 h-3" />
                      {sim.timelines?.length || 0} timelines
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatRelativeTime(sim.createdAt)}
                    </span>
                    <span className="capitalize">{sim.scenarioStyle}</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-violet-400 flex-shrink-0 mt-0.5 transition-colors" />
              </div>
            </div>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}

function WhatIfSuggestions() {
  return (
    <div className="card-dark p-5">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="w-4 h-4 text-violet-400" />
        <h3 className="text-white font-semibold text-sm">What If Generator</h3>
      </div>
      <div className="space-y-2">
        {DEMO_WHAT_IF_SUGGESTIONS.slice(0, 5).map((suggestion, i) => (
          <Link key={i} href={`/simulate?q=${encodeURIComponent(suggestion)}`}>
            <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors group cursor-pointer">
              <div className="w-1.5 h-1.5 rounded-full bg-violet-400/60 flex-shrink-0" />
              <span className="text-white/60 text-xs group-hover:text-white/90 transition-colors leading-relaxed">
                {suggestion}
              </span>
              <ArrowRight className="w-3 h-3 text-white/20 group-hover:text-violet-400 ml-auto flex-shrink-0 transition-colors" />
            </div>
          </Link>
        ))}
      </div>
      <Link href="/simulate" className="mt-3 block">
        <Button variant="ghost" size="sm" className="w-full text-xs">
          Create your own question
          <Plus className="w-3 h-3" />
        </Button>
      </Link>
    </div>
  );
}

function DailyPossibility() {
  const possibilities = [
    "What if you said yes to that opportunity you turned down last year?",
    "What if you had moved to the city you always dreamed about?",
    "What if you had learned that skill five years earlier?",
    "What if you had taken that creative path instead?",
  ];
  const daily = possibilities[new Date().getDate() % possibilities.length];

  return (
    <div className="rounded-2xl bg-gradient-to-br from-cyan-900/30 to-midnight-800/60 border border-cyan-500/20 p-5">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-6 h-6 rounded-full bg-cyan-500/20 flex items-center justify-center">
          <TrendingUp className="w-3 h-3 text-cyan-400" />
        </div>
        <span className="text-cyan-300 text-xs font-medium">Today&apos;s Possibility</span>
      </div>
      <p className="text-white/80 text-sm leading-relaxed mb-4 italic">{daily}</p>
      <Link href={`/simulate?q=${encodeURIComponent(daily)}`}>
        <Button variant="outline" size="sm" className="w-full border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/10">
          Explore This
          <ArrowRight className="w-3.5 h-3.5" />
        </Button>
      </Link>
    </div>
  );
}

export default function DashboardPage() {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate loading
    const t = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  const name = session?.user?.name?.split(' ')[0] || 'Explorer';

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      {/* Welcome */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <WelcomeBanner name={name} />
      </motion.div>

      {/* Stats */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <QuickStats />
      </motion.div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent simulations */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-white font-semibold flex items-center gap-2">
              <Clock className="w-4 h-4 text-white/40" />
              Recent Simulations
            </h2>
            <Link href="/simulations" className="text-xs text-violet-400 hover:text-violet-300 transition-colors flex items-center gap-1">
              View all
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <SkeletonCard key={i} className="h-20" />)}
            </div>
          ) : (
            <RecentSimulations simulations={DEMO_SIMULATIONS} />
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          <DailyPossibility />
          <WhatIfSuggestions />

          {/* Quick actions */}
          <div className="card-dark p-5 space-y-3">
            <h3 className="text-white font-semibold text-sm flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-400" />
              Quick Actions
            </h3>
            {[
              { label: 'Chat with alternate self', href: '/chat', icon: MessageSquare },
              { label: 'Write a diary entry', href: '/diary', icon: BookOpen },
              { label: 'Explore multiverse', href: '/multiverse', icon: GitBranch },
              { label: 'Saved scenarios', href: '/saved', icon: Bookmark },
            ].map(({ label, href, icon: Icon }) => (
              <Link key={href} href={href}>
                <div className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-white/5 transition-colors group cursor-pointer">
                  <Icon className="w-4 h-4 text-white/30 group-hover:text-violet-400 transition-colors flex-shrink-0" />
                  <span className="text-white/60 text-xs group-hover:text-white transition-colors">{label}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-white/20 group-hover:text-white/40 ml-auto transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
