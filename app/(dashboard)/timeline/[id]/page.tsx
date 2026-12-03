'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowLeft, MessageSquare, BookOpen, MapPin, Briefcase,
  Trophy, AlertCircle, Users, TrendingUp, Calendar, Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SkeletonCard } from '@/components/ui/loading';
import { getTimelineColor, formatCurrency } from '@/lib/utils';
import { DEMO_TIMELINES } from '@/lib/demo-data';
import type { Timeline } from '@/types';

export default function TimelineDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [timeline, setTimeline] = useState<Timeline | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const demo = DEMO_TIMELINES.find((t) => t.id === id);
    if (demo) {
      setTimeline(demo as unknown as Timeline);
      setLoading(false);
      return;
    }

    fetch(`/api/timeline/${id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.timeline) setTimeline(data.timeline);
        else { setTimeline(DEMO_TIMELINES[0] as unknown as Timeline); }
      })
      .catch(() => setTimeline(DEMO_TIMELINES[0] as unknown as Timeline))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="max-w-3xl mx-auto px-6 py-8 space-y-4">
      {[1, 2, 3].map((i) => <SkeletonCard key={i} />)}
    </div>
  );

  if (!timeline) return null;

  const color = getTimelineColor(timeline.colorScheme);
  const colorVariant = timeline.colorScheme as 'violet' | 'cyan' | 'emerald' | 'rose' | 'amber' | 'indigo';

  return (
    <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">
      {/* Header */}
      <div>
        <button onClick={() => router.back()} className="flex items-center gap-2 text-white/40 hover:text-white/70 text-sm mb-4 transition-colors">
          <ArrowLeft className="w-4 h-4" />Back
        </button>

        <div className="flex items-start gap-4">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-bold flex-shrink-0"
            style={{ background: `linear-gradient(135deg, ${color}40, ${color}20)`, border: `1px solid ${color}30` }}
          >
            {timeline.title[0]}
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
              <span className="text-xs font-medium" style={{ color }}>{timeline.colorScheme}</span>
            </div>
            <h1 className="text-2xl font-bold text-white">{timeline.title}</h1>
            {timeline.tagline && <p className="text-white/40 italic mt-1">{timeline.tagline}</p>}
          </div>
        </div>

        <div className="flex flex-wrap gap-3 mt-5">
          <Link href={`/chat/${timeline.id}`}>
            <Button size="sm"><MessageSquare className="w-3.5 h-3.5" />Chat With This Self</Button>
          </Link>
          <Link href={`/diary?timeline=${timeline.id}`}>
            <Button variant="secondary" size="sm"><BookOpen className="w-3.5 h-3.5" />Write Diary Entry</Button>
          </Link>
        </div>
      </div>

      {/* Key facts */}
      <div className="grid grid-cols-2 gap-4">
        {[
          { icon: Briefcase, label: 'Career', value: timeline.career },
          { icon: MapPin, label: 'Location', value: timeline.location },
        ].map(({ icon: Icon, label, value }) => value ? (
          <div key={label} className="card-dark p-4">
            <div className="flex items-center gap-2 mb-1">
              <Icon className="w-4 h-4 text-white/30" />
              <span className="text-xs text-white/40">{label}</span>
            </div>
            <p className="text-white font-medium text-sm">{value}</p>
          </div>
        ) : null)}
      </div>

      {/* Lifestyle */}
      {timeline.lifestyle && (
        <div className="card-dark p-5">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4" style={{ color }} />
            <h3 className="text-white font-semibold">Lifestyle</h3>
          </div>
          <p className="text-white/60 text-sm leading-relaxed">{timeline.lifestyle}</p>
        </div>
      )}

      {/* Narrative */}
      {timeline.summaryNarrative && (
        <div className="card-dark p-5">
          <h3 className="text-white font-semibold mb-3">The Full Story</h3>
          <div className="space-y-3">
            {timeline.summaryNarrative.split('\n\n').filter(Boolean).map((p, i) => (
              <p key={i} className="text-white/60 text-sm leading-relaxed">{p}</p>
            ))}
          </div>
        </div>
      )}

      {/* Identity */}
      {timeline.identity && (
        <div className="card-dark p-5" style={{ borderColor: color + '20' }}>
          <h3 className="text-white font-semibold mb-3">Alternate Identity</h3>
          <div className="flex items-start gap-4">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg flex-shrink-0"
              style={{ background: `${color}30`, color }}
            >
              {(timeline.identity as { name?: string }).name?.[0] || '?'}
            </div>
            <div className="space-y-1">
              <p className="text-white font-semibold">{(timeline.identity as { name?: string }).name}</p>
              <p className="text-white/40 text-sm">{(timeline.identity as { title?: string }).title}</p>
              <p className="text-white/60 text-sm">{(timeline.identity as { bio?: string }).bio}</p>
              {(timeline.identity as { values?: string[] }).values?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {((timeline.identity as { values?: string[] }).values || []).map((v, i) => (
                    <Badge key={i} variant={colorVariant}>{v}</Badge>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Timeline events */}
      {timeline.events && timeline.events.length > 0 && (
        <div className="card-dark p-5">
          <div className="flex items-center gap-2 mb-5">
            <Calendar className="w-4 h-4" style={{ color }} />
            <h3 className="text-white font-semibold">Life Timeline</h3>
          </div>
          <div className="relative pl-8">
            <div className="absolute left-3 top-0 bottom-0 w-px" style={{ background: `linear-gradient(to bottom, transparent, ${color}60, transparent)` }} />
            <div className="space-y-6">
              {[...timeline.events].sort((a, b) => a.year - b.year).map((event) => (
                <div key={event.id} className="relative">
                  <div className="absolute -left-9 top-0.5 w-3 h-3 rounded-full border-2" style={{ backgroundColor: color + '30', borderColor: color }} />
                  <div
                    className="text-xs font-bold inline-block px-2 py-0.5 rounded mb-1"
                    style={{ backgroundColor: color + '20', color }}
                  >
                    Year {event.year}
                  </div>
                  <h4 className="text-white font-medium text-sm">{event.title}</h4>
                  <p className="text-white/40 text-xs mt-1 leading-relaxed">{event.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Achievements */}
      {timeline.achievements && timeline.achievements.length > 0 && (
        <div className="card-dark p-5">
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="w-4 h-4 text-amber-400" />
            <h3 className="text-white font-semibold">Achievements</h3>
          </div>
          <div className="space-y-2">
            {timeline.achievements.map((a, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-amber-500/5 border border-amber-500/10">
                <Trophy className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
                <p className="text-white/70 text-sm">{a}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Challenges */}
      {timeline.challenges && timeline.challenges.length > 0 && (
        <div className="card-dark p-5">
          <div className="flex items-center gap-2 mb-4">
            <AlertCircle className="w-4 h-4 text-rose-400" />
            <h3 className="text-white font-semibold">Challenges</h3>
          </div>
          <div className="space-y-2">
            {timeline.challenges.map((c, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-rose-500/5 border border-rose-500/10">
                <div className="w-1.5 h-1.5 rounded-full bg-rose-400 mt-1.5 flex-shrink-0" />
                <p className="text-white/60 text-sm">{c}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
