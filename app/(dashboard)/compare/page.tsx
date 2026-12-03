'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  MapPin,
  Briefcase,
  Trophy,
  AlertCircle,
  TrendingUp,
  Zap,
  ArrowRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DEMO_TIMELINES } from '@/lib/demo-data';
import { getTimelineColor, formatCurrency } from '@/lib/utils';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

function ComparisonSection({
  title,
  icon: Icon,
  timelines,
  renderContent,
}: {
  title: string;
  icon: React.ElementType;
  timelines: typeof DEMO_TIMELINES;
  renderContent: (t: (typeof DEMO_TIMELINES)[0]) => React.ReactNode;
}) {
  return (
    <div className="card-dark p-6">
      <div className="flex items-center gap-2 mb-5">
        <Icon className="w-4 h-4 text-violet-400" />
        <h3 className="text-white font-semibold">{title}</h3>
      </div>
      <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${timelines.length}, 1fr)` }}>
        {timelines.map((t) => (
          <div key={t.id} className="space-y-2">
            <div
              className="text-xs font-semibold px-2 py-1 rounded flex items-center gap-1.5"
              style={{ color: getTimelineColor(t.colorScheme), background: getTimelineColor(t.colorScheme) + '15' }}
            >
              <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: getTimelineColor(t.colorScheme) }} />
              {t.title}
            </div>
            {renderContent(t)}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ComparePage() {
  const timelines = DEMO_TIMELINES;

  // Build financial chart data
  const chartData = (() => {
    const years = [1, 2, 3, 5, 7, 10];
    return years.map((year) => {
      const point: Record<string, number | string> = { year: `Y${year}` };
      timelines.forEach((t) => {
        const fp = t.financialPath;
        if (fp?.yearlyData) {
          const nearest = fp.yearlyData.reduce((prev, curr) =>
            Math.abs(curr.year - year) < Math.abs(prev.year - year) ? curr : prev
          );
          point[`${t.title} Income`] = nearest.income;
        }
      });
      return point;
    });
  })();

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-2 mb-2">
          <BarChart3 className="w-5 h-5 text-violet-400" />
          <h1 className="text-2xl font-bold text-white">Life Comparison</h1>
        </div>
        <p className="text-white/40 text-sm">
          Side-by-side comparison of your alternate timelines.
        </p>
      </motion.div>

      {/* Timeline headers */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid gap-4"
        style={{ gridTemplateColumns: `repeat(${timelines.length}, 1fr)` }}
      >
        {timelines.map((t, i) => {
          const color = getTimelineColor(t.colorScheme);
          return (
            <div
              key={t.id}
              className="rounded-2xl p-5 border"
              style={{ borderColor: color + '30', background: color + '08' }}
            >
              <div
                className="text-xs font-bold mb-2"
                style={{ color }}
              >
                Timeline {String.fromCharCode(65 + i)}
              </div>
              <h3 className="text-white font-bold text-base leading-tight mb-1">{t.title}</h3>
              <p className="text-white/40 text-xs">{t.tagline}</p>
            </div>
          );
        })}
      </motion.div>

      {/* Career comparison */}
      <ComparisonSection
        title="Career & Location"
        icon={Briefcase}
        timelines={timelines}
        renderContent={(t) => (
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm">
              <Briefcase className="w-3 h-3 text-white/30" />
              <span className="text-white/70">{t.career}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <MapPin className="w-3 h-3 text-white/30" />
              <span className="text-white/70">{t.location}</span>
            </div>
          </div>
        )}
      />

      {/* Achievements */}
      <ComparisonSection
        title="Major Achievements"
        icon={Trophy}
        timelines={timelines}
        renderContent={(t) => (
          <div className="space-y-1.5">
            {t.achievements.slice(0, 3).map((a, i) => (
              <div key={i} className="flex items-start gap-2">
                <div
                  className="w-1 h-1 rounded-full flex-shrink-0 mt-1.5"
                  style={{ backgroundColor: getTimelineColor(t.colorScheme) }}
                />
                <span className="text-white/60 text-xs">{a}</span>
              </div>
            ))}
          </div>
        )}
      />

      {/* Challenges */}
      <ComparisonSection
        title="Key Challenges"
        icon={AlertCircle}
        timelines={timelines}
        renderContent={(t) => (
          <div className="space-y-1.5">
            {t.challenges.slice(0, 2).map((c, i) => (
              <div key={i} className="flex items-start gap-2">
                <div className="w-1 h-1 rounded-full bg-rose-400/60 flex-shrink-0 mt-1.5" />
                <span className="text-white/60 text-xs">{c}</span>
              </div>
            ))}
          </div>
        )}
      />

      {/* Financial chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="card-dark p-6"
      >
        <div className="flex items-center gap-2 mb-2">
          <TrendingUp className="w-4 h-4 text-emerald-400" />
          <h3 className="text-white font-semibold">Income Trajectory (Illustrative)</h3>
        </div>
        <p className="text-white/25 text-xs mb-5">
          ⚠️ These figures are illustrative assumptions — not financial predictions or guarantees.
        </p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                {timelines.map((t) => (
                  <linearGradient key={t.id} id={`grad-${t.id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={getTimelineColor(t.colorScheme)} stopOpacity={0.3} />
                    <stop offset="100%" stopColor={getTimelineColor(t.colorScheme)} stopOpacity={0} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="year" stroke="rgba(255,255,255,0.3)" fontSize={12} />
              <YAxis
                stroke="rgba(255,255,255,0.3)"
                fontSize={12}
                tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
              />
              <Tooltip
                contentStyle={{ backgroundColor: '#0a0228', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                labelStyle={{ color: 'white' }}
                itemStyle={{ color: 'rgba(255,255,255,0.7)' }}
                formatter={(v: number) => [formatCurrency(v), '']}
              />
              <Legend />
              {timelines.map((t) => (
                <Area
                  key={t.id}
                  type="monotone"
                  dataKey={`${t.title} Income`}
                  stroke={getTimelineColor(t.colorScheme)}
                  fill={`url(#grad-${t.id})`}
                  strokeWidth={2}
                  dot={{ fill: getTimelineColor(t.colorScheme), r: 3 }}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Skills */}
      <ComparisonSection
        title="Skills Developed"
        icon={Zap}
        timelines={timelines}
        renderContent={(t) => (
          <div className="flex flex-wrap gap-1.5">
            {t.skills.slice(0, 4).map((s, i) => (
              <span
                key={i}
                className="text-xs px-2 py-0.5 rounded-full border"
                style={{
                  color: getTimelineColor(t.colorScheme),
                  borderColor: getTimelineColor(t.colorScheme) + '30',
                  backgroundColor: getTimelineColor(t.colorScheme) + '10',
                }}
              >
                {s}
              </span>
            ))}
          </div>
        )}
      />
    </div>
  );
}
