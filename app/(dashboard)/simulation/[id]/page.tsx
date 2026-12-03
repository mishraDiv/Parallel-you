'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  GitBranch,
  MessageSquare,
  BookOpen,
  BarChart3,
  Share2,
  Bookmark,
  MapPin,
  Briefcase,
  Trophy,
  AlertCircle,
  TrendingUp,
  Users,
  Clock,
  Sparkles,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SkeletonCard } from '@/components/ui/loading';
import { getTimelineColor, formatCurrency, formatDate, cn } from '@/lib/utils';
import { DEMO_SIMULATIONS } from '@/lib/demo-data';
import { getTemporarySimulation } from '@/lib/local-simulations';
import type { Simulation, Timeline } from '@/types';

function TimelineCard({
  timeline,
  index,
  onSelect,
  isSelected,
}: {
  timeline: Timeline;
  index: number;
  onSelect: () => void;
  isSelected: boolean;
}) {
  const color = getTimelineColor(timeline.colorScheme);
  const colorVariant = timeline.colorScheme as 'violet' | 'cyan' | 'emerald' | 'rose' | 'amber' | 'indigo';

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      onClick={onSelect}
      className={cn(
        'card-dark p-6 cursor-pointer transition-all duration-300 group',
        isSelected
          ? 'border-opacity-60 shadow-lg'
          : 'hover:-translate-y-1',
      )}
      style={isSelected ? { borderColor: color + '60', boxShadow: `0 0 20px ${color}20` } : {}}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: color, boxShadow: `0 0 6px ${color}` }}
            />
            <span className="text-xs font-medium" style={{ color }}>
              Timeline {String.fromCharCode(65 + index)}
            </span>
          </div>
          <h3 className="text-white font-bold text-lg leading-tight">{timeline.title}</h3>
          {timeline.tagline && (
            <p className="text-white/40 text-sm mt-1 italic">{timeline.tagline}</p>
          )}
        </div>
        <ChevronRight className={cn(
          'w-5 h-5 flex-shrink-0 mt-1 transition-all',
          isSelected ? 'opacity-100 rotate-90' : 'opacity-20 group-hover:opacity-60'
        )} style={{ color }} />
      </div>

      {/* Key stats */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        {timeline.career && (
          <div className="flex items-start gap-2">
            <Briefcase className="w-3.5 h-3.5 text-white/30 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-xs text-white/30">Career</p>
              <p className="text-white/80 text-sm font-medium leading-tight">{timeline.career}</p>
            </div>
          </div>
        )}
        {timeline.location && (
          <div className="flex items-start gap-2">
            <MapPin className="w-3.5 h-3.5 text-white/30 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-xs text-white/30">Location</p>
              <p className="text-white/80 text-sm font-medium leading-tight">{timeline.location}</p>
            </div>
          </div>
        )}
      </div>

      {/* Achievements preview */}
      {timeline.achievements && timeline.achievements.length > 0 && (
        <div className="mb-4">
          <div className="flex flex-wrap gap-1.5">
            {timeline.achievements.slice(0, 2).map((ach, i) => (
              <Badge key={i} variant={colorVariant} className="text-xs">
                <Trophy className="w-2.5 h-2.5" />
                {ach.length > 50 ? ach.slice(0, 50) + '...' : ach}
              </Badge>
            ))}
            {timeline.achievements.length > 2 && (
              <Badge variant="ghost">+{timeline.achievements.length - 2} more</Badge>
            )}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 mt-4 pt-4 border-t border-white/5">
        <Link href={`/timeline/${timeline.id}`} onClick={(e) => e.stopPropagation()}>
          <Button variant="secondary" size="sm" className="text-xs">
            <ExternalLink className="w-3 h-3" />
            Full Story
          </Button>
        </Link>
        <Link href={`/chat/${timeline.id}`} onClick={(e) => e.stopPropagation()}>
          <Button variant="ghost" size="sm" className="text-xs">
            <MessageSquare className="w-3 h-3" />
            Chat
          </Button>
        </Link>
        <Link href={`/diary?timeline=${timeline.id}`} onClick={(e) => e.stopPropagation()}>
          <Button variant="ghost" size="sm" className="text-xs">
            <BookOpen className="w-3 h-3" />
            Diary
          </Button>
        </Link>
      </div>
    </motion.div>
  );
}

function SelectedTimelineDetail({ timeline }: { timeline: Timeline }) {
  const color = getTimelineColor(timeline.colorScheme);

  return (
    <motion.div
      key={timeline.id}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Narrative */}
      {timeline.summaryNarrative && (
        <div className="card-dark p-6">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-4 h-4" style={{ color }} />
            <h3 className="text-white font-semibold">The Story</h3>
          </div>
          <div className="space-y-3">
            {timeline.summaryNarrative.split('\n\n').filter(Boolean).map((para, i) => (
              <p key={i} className="text-white/60 text-sm leading-relaxed">{para}</p>
            ))}
          </div>
        </div>
      )}

      {/* Timeline events */}
      {timeline.events && timeline.events.length > 0 && (
        <div className="card-dark p-6">
          <div className="flex items-center gap-2 mb-5">
            <Clock className="w-4 h-4" style={{ color }} />
            <h3 className="text-white font-semibold">Life Timeline</h3>
          </div>
          <div className="relative pl-6">
            <div className="absolute left-0 top-0 bottom-0 w-px" style={{ background: `linear-gradient(to bottom, transparent, ${color}60, transparent)` }} />
            <div className="space-y-5">
              {[...timeline.events].sort((a, b) => a.year - b.year).map((event, i) => (
                <div key={event.id} className="relative">
                  <div
                    className="absolute -left-7 top-1 w-2.5 h-2.5 rounded-full border-2"
                    style={{ backgroundColor: color + '30', borderColor: color }}
                  />
                  <div className="flex items-start gap-3">
                    <div
                      className="text-xs font-bold px-2 py-0.5 rounded flex-shrink-0"
                      style={{ backgroundColor: color + '20', color }}
                    >
                      Y{event.year}
                    </div>
                    <div>
                      <p className="text-white font-medium text-sm">{event.title}</p>
                      <p className="text-white/40 text-xs mt-1 leading-relaxed">{event.description}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className={cn(
                          'text-[10px] px-1.5 py-0.5 rounded-full border',
                          event.type === 'milestone' ? 'bg-violet-500/15 border-violet-500/30 text-violet-400' :
                          event.type === 'challenge' ? 'bg-rose-500/15 border-rose-500/30 text-rose-400' :
                          event.type === 'turning_point' ? 'bg-amber-500/15 border-amber-500/30 text-amber-400' :
                          'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                        )}>
                          {event.type.replace('_', ' ')}
                        </span>
                        <span className="text-[10px] text-white/20 capitalize">{event.impact} impact</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Challenges */}
      {timeline.challenges && timeline.challenges.length > 0 && (
        <div className="card-dark p-6">
          <div className="flex items-center gap-2 mb-4">
            <AlertCircle className="w-4 h-4 text-rose-400" />
            <h3 className="text-white font-semibold">Challenges Faced</h3>
          </div>
          <div className="space-y-2">
            {timeline.challenges.map((c, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-rose-500/5 border border-rose-500/10">
                <div className="w-1.5 h-1.5 rounded-full bg-rose-400 flex-shrink-0 mt-1.5" />
                <p className="text-white/60 text-sm">{c}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Financial path */}
      {timeline.financialPath && (
        <div className="card-dark p-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <h3 className="text-white font-semibold">Financial Trajectory</h3>
          </div>
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="text-center p-3 rounded-xl bg-white/3">
              <p className="text-white font-bold text-lg">
                {formatCurrency((timeline.financialPath as { startSalary: number }).startSalary)}
              </p>
              <p className="text-white/40 text-xs">Starting income</p>
            </div>
            <div className="text-center p-3 rounded-xl bg-white/3">
              <p className="text-white font-bold text-lg">
                {formatCurrency((timeline.financialPath as { peakSalary: number }).peakSalary)}
              </p>
              <p className="text-white/40 text-xs">Peak income</p>
            </div>
            <div className="text-center p-3 rounded-xl bg-white/3">
              <p className="text-white font-bold text-lg">
                {formatCurrency((timeline.financialPath as { netWorthEstimate: number }).netWorthEstimate)}
              </p>
              <p className="text-white/40 text-xs">Net worth est.</p>
            </div>
          </div>
          <p className="text-white/25 text-xs italic p-3 rounded-lg bg-white/3">
            ⚠️ {(timeline.financialPath as { disclaimer: string }).disclaimer}
          </p>
        </div>
      )}

      {/* Relationships */}
      {timeline.relationships && (timeline.relationships as unknown[]).length > 0 && (
        <div className="card-dark p-6">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-4 h-4 text-cyan-400" />
            <h3 className="text-white font-semibold">Key Relationships</h3>
            <span className="text-white/20 text-xs">(fictional)</span>
          </div>
          <div className="space-y-3">
            {(timeline.relationships as Array<{ name: string; role: string; description: string }>).map((rel, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-white/3">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                  style={{ backgroundColor: color + '30', color }}
                >
                  {rel.name[0]}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-white font-medium text-sm">{rel.name}</p>
                    <span className="text-xs text-white/30">{rel.role}</span>
                  </div>
                  <p className="text-white/50 text-xs mt-0.5">{rel.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}

export default function SimulationPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [simulation, setSimulation] = useState<Simulation | null>(null);
  const [selectedTimeline, setSelectedTimeline] = useState<Timeline | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [isTemporary, setIsTemporary] = useState(false);

  useEffect(() => {
    async function load() {
      // Check if demo
      if (id === 'demo-sim-1') {
        setSimulation(DEMO_SIMULATIONS[0] as unknown as Simulation);
        setSelectedTimeline(DEMO_SIMULATIONS[0].timelines[0] as unknown as Timeline);
        setIsDemoMode(true);
        setLoading(false);
        return;
      }

      if (id.startsWith('temp-')) {
        try {
          const cachedSimulation = getTemporarySimulation(id);
          if (cachedSimulation) {
            setSimulation(cachedSimulation);
            setSelectedTimeline(cachedSimulation.timelines[0] || null);
            setIsTemporary(true);
            setLoading(false);
            return;
          }
        } catch (error) {
          console.error('Unable to load locally cached simulation:', error);
        }
      }

      try {
        const res = await fetch(`/api/simulation/${id}`);
        if (!res.ok) {
          // Fall back to demo
          setSimulation(DEMO_SIMULATIONS[0] as unknown as Simulation);
          setSelectedTimeline(DEMO_SIMULATIONS[0].timelines[0] as unknown as Timeline);
          setIsDemoMode(true);
        } else {
          const data = await res.json();
          setSimulation(data.simulation);
          setSelectedTimeline(data.simulation.timelines[0]);
        }
      } catch {
        setSimulation(DEMO_SIMULATIONS[0] as unknown as Simulation);
        setSelectedTimeline(DEMO_SIMULATIONS[0].timelines[0] as unknown as Timeline);
        setIsDemoMode(true);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-4">
        {[1, 2, 3].map((i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  if (!simulation) return null;

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-white/40 hover:text-white/70 text-sm mb-3 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <h1 className="text-xl md:text-2xl font-bold text-white mb-2 max-w-2xl">
            &ldquo;{simulation.question}&rdquo;
          </h1>
          <div className="flex flex-wrap items-center gap-3 text-xs text-white/30">
            <span className="flex items-center gap-1">
              <GitBranch className="w-3.5 h-3.5" />
              {simulation.timelines?.length || 0} timelines
            </span>
            <span className="capitalize">{simulation.scenarioStyle} style</span>
            <span>{simulation.duration} year simulation</span>
            {isDemoMode && (
              <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30">
                Demo Mode
              </span>
            )}
            {isTemporary && (
              <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30">
                Not saved to account
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <Button variant="secondary" size="sm">
            <Share2 className="w-3.5 h-3.5" />
            Share
          </Button>
          <Button variant="secondary" size="sm">
            <Bookmark className="w-3.5 h-3.5" />
            Save
          </Button>
          <Link href={`/compare?sim=${id}`}>
            <Button variant="secondary" size="sm">
              <BarChart3 className="w-3.5 h-3.5" />
              Compare
            </Button>
          </Link>
        </div>
      </div>

      {/* Main layout */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Timeline cards */}
        <div className="xl:col-span-1 space-y-4">
          <h2 className="text-white/60 text-sm font-medium flex items-center gap-2">
            <GitBranch className="w-4 h-4" />
            Your Alternate Timelines
          </h2>
          {simulation.timelines?.map((timeline, i) => (
            <TimelineCard
              key={timeline.id}
              timeline={timeline as Timeline}
              index={i}
              onSelect={() => setSelectedTimeline(timeline as Timeline)}
              isSelected={selectedTimeline?.id === timeline.id}
            />
          ))}
        </div>

        {/* Detail panel */}
        <div className="xl:col-span-2">
          {selectedTimeline ? (
            <SelectedTimelineDetail timeline={selectedTimeline} />
          ) : (
            <div className="card-dark p-10 text-center">
              <p className="text-white/40">Select a timeline to explore its story</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
