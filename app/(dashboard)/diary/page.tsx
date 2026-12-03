'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Sparkles,
  Calendar,
  Heart,
  Star,
  RefreshCw,
  Info,
  ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/ui/loading';
import { toast } from 'sonner';
import { DEMO_TIMELINES } from '@/lib/demo-data';
import { getTemporarySimulations } from '@/lib/local-simulations';
import { getTimelineColor, formatDate } from '@/lib/utils';
import type { Timeline } from '@/types';

interface DiaryEntry {
  id: string;
  content: string;
  timelineId: string;
  simulatedDate: string;
  isFavorite: boolean;
}

export default function DiaryPage() {
  const [selectedTimeline, setSelectedTimeline] = useState<string>(DEMO_TIMELINES[0].id);
  const [simulatedDate, setSimulatedDate] = useState<string>(
    new Date(Date.now() + 365 * 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [generating, setGenerating] = useState(false);
  const [currentEntry, setCurrentEntry] = useState<DiaryEntry | null>(null);
  const [savedEntries, setSavedEntries] = useState<DiaryEntry[]>([]);
  const [temporaryTimelines, setTemporaryTimelines] = useState<Timeline[]>([]);

  useEffect(() => {
    try {
      setTemporaryTimelines(getTemporarySimulations().flatMap((simulation) => simulation.timelines));
    } catch (error) {
      console.error('Unable to load locally cached timelines:', error);
    }
  }, []);

  const availableTimelines = [...DEMO_TIMELINES as unknown as Timeline[], ...temporaryTimelines];
  const timeline = availableTimelines.find((t) => t.id === selectedTimeline);
  const color = timeline ? getTimelineColor(timeline.colorScheme) : '#8b5cf6';

  async function generateEntry() {
    setGenerating(true);
    try {
      const res = await fetch('/api/diary/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          timelineId: selectedTimeline,
          simulatedDate,
          timelineContext: selectedTimeline.startsWith('temp-') ? timeline : undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      setCurrentEntry({
        id: Date.now().toString(),
        content: data.content,
        timelineId: selectedTimeline,
        simulatedDate,
        isFavorite: false,
      });
    } catch {
      toast.error('Failed to generate diary entry. Please try again.');
    } finally {
      setGenerating(false);
    }
  }

  function saveEntry() {
    if (!currentEntry) return;
    setSavedEntries((prev) => [currentEntry, ...prev.filter((e) => e.id !== currentEntry.id)]);
    toast.success('Entry saved to your diary');
  }

  function toggleFavorite(id: string) {
    if (currentEntry?.id === id) {
      setCurrentEntry((prev) => prev ? { ...prev, isFavorite: !prev.isFavorite } : null);
    }
    setSavedEntries((prev) =>
      prev.map((e) => e.id === id ? { ...e, isFavorite: !e.isFavorite } : e)
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-2">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-violet-400" />
          <h1 className="text-2xl font-bold text-white">Future Diary</h1>
        </div>
        <p className="text-white/40 text-sm">
          Read diary entries from your alternate self on any simulated date.
        </p>
        <div className="flex items-center gap-2 p-3 rounded-xl bg-amber-500/5 border border-amber-500/15 text-amber-300/50 text-xs">
          <Info className="w-3.5 h-3.5 flex-shrink-0" />
          All diary entries are AI-generated fiction — creative explorations, not real events.
        </div>
      </motion.div>

      {/* Generator */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <div className="card-dark p-6 space-y-5">
          <h2 className="text-white font-semibold flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-violet-400" />
            Generate a Diary Entry
          </h2>

          {/* Timeline selector */}
          <div className="space-y-2">
            <label className="text-sm text-white/60 font-medium">Select Timeline</label>
            <div className="grid gap-2">
              {availableTimelines.map((t) => {
                const c = getTimelineColor(t.colorScheme);
                return (
                  <button
                    key={t.id}
                    onClick={() => setSelectedTimeline(t.id)}
                    className="flex items-center gap-3 p-3 rounded-xl border text-left transition-all"
                    style={selectedTimeline === t.id
                      ? { borderColor: c + '50', backgroundColor: c + '10' }
                      : { borderColor: 'rgba(255,255,255,0.05)', backgroundColor: 'transparent' }
                    }
                  >
                    <div
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{ backgroundColor: c, boxShadow: `0 0 6px ${c}` }}
                    />
                    <div className="min-w-0">
                      <p className="text-white text-sm font-medium leading-tight">{t.title}</p>
                      <p className="text-white/40 text-xs">{t.career} · {t.location}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date selector */}
          <div className="space-y-2">
            <label className="text-sm text-white/60 font-medium flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5" />
              Simulated Entry Date
            </label>
            <input
              type="date"
              value={simulatedDate}
              onChange={(e) => setSimulatedDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              max={new Date(Date.now() + 20 * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
              className="w-full bg-midnight-800/80 border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-violet-500/50 transition-all"
            />
          </div>

          <Button onClick={generateEntry} loading={generating} className="w-full" size="lg">
            <BookOpen className="w-4 h-4" />
            Generate Diary Entry
          </Button>
        </div>
      </motion.div>

      {/* Current entry */}
      <AnimatePresence>
        {currentEntry && (
          <motion.div
            key={currentEntry.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="card-dark p-6"
            style={{ borderColor: color + '20' }}
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-white font-semibold flex items-center gap-2">
                  <BookOpen className="w-4 h-4" style={{ color }} />
                  {timeline?.title} — Diary Entry
                </h3>
                <p className="text-white/40 text-xs mt-1">
                  Simulated: {formatDate(currentEntry.simulatedDate)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleFavorite(currentEntry.id)}
                  className="p-2 rounded-lg hover:bg-white/5 transition-colors"
                >
                  <Star className={`w-4 h-4 ${currentEntry.isFavorite ? 'text-amber-400 fill-amber-400' : 'text-white/30'}`} />
                </button>
                <button
                  onClick={generateEntry}
                  disabled={generating}
                  className="p-2 rounded-lg hover:bg-white/5 transition-colors text-white/30 hover:text-white/60"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="prose prose-invert max-w-none">
              <div className="bg-midnight-900/40 rounded-xl p-5 border border-white/5">
                <p className="text-white/70 text-sm leading-relaxed whitespace-pre-wrap font-mono">
                  {currentEntry.content}
                </p>
              </div>
            </div>

            <div className="flex gap-3 mt-4">
              <Button onClick={saveEntry} variant="secondary" size="sm">
                <Heart className="w-3.5 h-3.5" />
                Save Entry
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Saved entries */}
      {savedEntries.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-white/60 text-sm font-medium flex items-center gap-2">
            <Heart className="w-4 h-4 text-rose-400" />
            Saved Entries ({savedEntries.length})
          </h2>
          {savedEntries.map((entry) => {
            const t = DEMO_TIMELINES.find((tl) => tl.id === entry.timelineId);
            const c = t ? getTimelineColor(t.colorScheme) : '#8b5cf6';
            return (
              <div key={entry.id} className="card-dark p-5" style={{ borderColor: c + '15' }}>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-white font-medium text-sm">{t?.title}</p>
                    <p className="text-white/30 text-xs">{formatDate(entry.simulatedDate)}</p>
                  </div>
                  <button onClick={() => toggleFavorite(entry.id)}>
                    <Star className={`w-4 h-4 ${entry.isFavorite ? 'text-amber-400 fill-amber-400' : 'text-white/20'}`} />
                  </button>
                </div>
                <p className="text-white/50 text-xs leading-relaxed line-clamp-4">
                  {entry.content}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
