'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap,
  GitBranch,
  Sparkles,
  Info,
  ArrowRight,
  Clock,
  Palette,
  FileText,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SimulationLoading } from '@/components/ui/loading';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { saveTemporarySimulation } from '@/lib/local-simulations';

type Duration = 1 | 5 | 10 | 20;
type NumTimelines = 2 | 3 | 4;
type ScenarioStyle = 'realistic' | 'optimistic' | 'experimental';
type DetailLevel = 'brief' | 'detailed' | 'cinematic';

const EXAMPLE_QUESTIONS = [
  "What if I had studied computer science instead?",
  "What if I had moved abroad five years ago?",
  "What if I had started my own company?",
  "What if I had pursued my creative passion instead of my career?",
  "What if I had taken that job offer I turned down?",
  "What if I had learned to code in my twenties?",
];

const STYLE_OPTIONS: { value: ScenarioStyle; label: string; desc: string; color: string }[] = [
  { value: 'realistic', label: 'Realistic', desc: 'Statistically plausible, with real setbacks', color: 'violet' },
  { value: 'optimistic', label: 'Optimistic', desc: 'Favorable but achievable outcomes', color: 'emerald' },
  { value: 'experimental', label: 'Experimental', desc: 'Unexpected, unconventional paths', color: 'cyan' },
];

const DETAIL_OPTIONS: { value: DetailLevel; label: string; desc: string }[] = [
  { value: 'brief', label: 'Brief', desc: 'Key facts, concise' },
  { value: 'detailed', label: 'Detailed', desc: 'Rich specifics and examples' },
  { value: 'cinematic', label: 'Cinematic', desc: 'Narrative depth, vivid scenes' },
];

export default function SimulatePage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [question, setQuestion] = useState(searchParams.get('q') || '');
  const [duration, setDuration] = useState<Duration>(10);
  const [numTimelines, setNumTimelines] = useState<NumTimelines>(3);
  const [scenarioStyle, setScenarioStyle] = useState<ScenarioStyle>('realistic');
  const [detailLevel, setDetailLevel] = useState<DetailLevel>('detailed');
  const [generating, setGenerating] = useState(false);
  const [charCount, setCharCount] = useState(0);

  useEffect(() => {
    setCharCount(question.length);
  }, [question]);

  async function handleGenerate() {
    if (!question.trim() || question.trim().length < 10) {
      toast.error('Please enter a question (at least 10 characters)');
      return;
    }

    setGenerating(true);

    try {
      const res = await fetch('/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: question.trim(),
          duration,
          numTimelines,
          scenarioStyle,
          detailLevel,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.configurationRequired) {
          toast.error('AI not configured — running in demo mode', { duration: 5000 });
          // Fall back to demo
          router.push(`/simulation/demo-sim-1`);
          return;
        }
        throw new Error(data.error || 'Generation failed');
      }

      if (data.dbOffline) {
        try {
          saveTemporarySimulation(data.simulation);
        } catch (error) {
          console.error('Unable to cache generated simulation:', error);
          toast.error('The result could not be saved in this tab. Please try again.');
          return;
        }
        toast.info('Database offline — this result is available for this tab only', { duration: 4000 });
      }

      router.push(`/simulation/${data.simulation.id}`);
    } catch (error) {
      console.error(error);
      toast.error('Generation failed. Loading demo instead.');
      router.push(`/simulation/demo-sim-1`);
    } finally {
      setGenerating(false);
    }
  }

  if (generating) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <SimulationLoading message="Crafting your alternate lives..." />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-12 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-3"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/30 text-violet-300 text-sm font-medium">
          <Zap className="w-3.5 h-3.5" />
          AI Life Simulator
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-white">
          What would your life look like?
        </h1>
        <p className="text-white/40 text-base max-w-lg mx-auto">
          Ask a "what if" question and get multiple distinct alternate life scenarios.
        </p>
      </motion.div>

      {/* Question input */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card-dark p-6 space-y-4"
      >
        <div className="flex items-center gap-2 text-white/60 text-sm font-medium">
          <Sparkles className="w-4 h-4 text-violet-400" />
          Your hypothetical question
        </div>

        <div className="relative">
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder='What if I had pursued my passion instead of taking the safe career path?'
            rows={4}
            maxLength={500}
            className="w-full bg-midnight-900/60 border border-white/10 rounded-xl p-4 text-white placeholder:text-white/20 text-base resize-none outline-none focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20 transition-all"
          />
          <div className="absolute bottom-3 right-3 text-xs text-white/20">
            {charCount}/500
          </div>
        </div>

        {/* Example questions */}
        <div>
          <p className="text-xs text-white/30 mb-2">Or try one of these:</p>
          <div className="flex flex-wrap gap-2">
            {EXAMPLE_QUESTIONS.slice(0, 4).map((eq) => (
              <button
                key={eq}
                onClick={() => setQuestion(eq)}
                className="text-xs px-3 py-1.5 rounded-lg bg-white/5 border border-white/5 text-white/40 hover:text-white/70 hover:border-violet-500/20 hover:bg-violet-500/5 transition-all"
              >
                {eq}
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Options */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid gap-5 md:grid-cols-2"
      >
        {/* Duration */}
        <div className="card-dark p-5 space-y-3">
          <div className="flex items-center gap-2 text-white/60 text-sm font-medium">
            <Clock className="w-4 h-4 text-cyan-400" />
            Simulation Duration
          </div>
          <div className="grid grid-cols-4 gap-2">
            {([1, 5, 10, 20] as Duration[]).map((d) => (
              <button
                key={d}
                onClick={() => setDuration(d)}
                className={cn(
                  'py-2 rounded-lg text-sm font-medium border transition-all',
                  duration === d
                    ? 'bg-violet-500/20 border-violet-500/40 text-violet-300'
                    : 'bg-white/3 border-white/5 text-white/40 hover:border-white/20 hover:text-white/60'
                )}
              >
                {d}y
              </button>
            ))}
          </div>
        </div>

        {/* Number of timelines */}
        <div className="card-dark p-5 space-y-3">
          <div className="flex items-center gap-2 text-white/60 text-sm font-medium">
            <GitBranch className="w-4 h-4 text-violet-400" />
            Number of Timelines
          </div>
          <div className="grid grid-cols-3 gap-2">
            {([2, 3, 4] as NumTimelines[]).map((n) => (
              <button
                key={n}
                onClick={() => setNumTimelines(n)}
                className={cn(
                  'py-2 rounded-lg text-sm font-medium border transition-all',
                  numTimelines === n
                    ? 'bg-violet-500/20 border-violet-500/40 text-violet-300'
                    : 'bg-white/3 border-white/5 text-white/40 hover:border-white/20 hover:text-white/60'
                )}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        {/* Scenario style */}
        <div className="card-dark p-5 space-y-3">
          <div className="flex items-center gap-2 text-white/60 text-sm font-medium">
            <Palette className="w-4 h-4 text-emerald-400" />
            Scenario Style
          </div>
          <div className="space-y-2">
            {STYLE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setScenarioStyle(opt.value)}
                className={cn(
                  'w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all',
                  scenarioStyle === opt.value
                    ? 'bg-violet-500/15 border-violet-500/40'
                    : 'bg-white/3 border-white/5 hover:border-white/15'
                )}
              >
                <span className={cn('text-sm font-medium', scenarioStyle === opt.value ? 'text-white' : 'text-white/50')}>
                  {opt.label}
                </span>
                <span className="text-xs text-white/30">{opt.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Detail level */}
        <div className="card-dark p-5 space-y-3">
          <div className="flex items-center gap-2 text-white/60 text-sm font-medium">
            <FileText className="w-4 h-4 text-rose-400" />
            Level of Detail
          </div>
          <div className="space-y-2">
            {DETAIL_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setDetailLevel(opt.value)}
                className={cn(
                  'w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all',
                  detailLevel === opt.value
                    ? 'bg-violet-500/15 border-violet-500/40'
                    : 'bg-white/3 border-white/5 hover:border-white/15'
                )}
              >
                <span className={cn('text-sm font-medium', detailLevel === opt.value ? 'text-white' : 'text-white/50')}>
                  {opt.label}
                </span>
                <span className="text-xs text-white/30">{opt.desc}</span>
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Disclaimer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="flex items-start gap-3 p-4 rounded-xl bg-white/3 border border-white/5"
      >
        <Info className="w-4 h-4 text-white/30 flex-shrink-0 mt-0.5" />
        <p className="text-white/30 text-xs leading-relaxed">
          All generated scenarios are <strong className="text-white/50">AI-created fiction</strong> — imaginative explorations based on your question, not predictions about your future. Financial figures include explicit hypothetical disclaimers.
        </p>
      </motion.div>

      {/* Generate button */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Button
          onClick={handleGenerate}
          loading={generating}
          size="xl"
          className="w-full group text-base"
          disabled={question.trim().length < 10}
        >
          <Zap className="w-5 h-5" />
          Generate Alternate Lives
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Button>
        <p className="text-center text-white/20 text-xs mt-3">
          Generating {numTimelines} timelines spanning {duration} year{duration > 1 ? 's' : ''} · {scenarioStyle} style · {detailLevel} detail
        </p>
      </motion.div>
    </div>
  );
}
