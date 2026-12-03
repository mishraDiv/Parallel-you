'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { MessageSquare, Sparkles, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DEMO_TIMELINES } from '@/lib/demo-data';
import { getTimelineColor } from '@/lib/utils';

export default function ChatIndexPage() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-12 space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-3"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/30 text-violet-300 text-sm font-medium">
          <MessageSquare className="w-3.5 h-3.5" />
          Alternate Self Chat
        </div>
        <h1 className="text-3xl font-bold text-white">Talk to your other self</h1>
        <p className="text-white/40">
          Select an alternate timeline below to begin a conversation with that version of you.
        </p>
      </motion.div>

      <div className="space-y-4">
        {DEMO_TIMELINES.map((timeline, i) => {
          const color = getTimelineColor(timeline.colorScheme);
          return (
            <motion.div
              key={timeline.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Link href={`/chat/${timeline.id}`}>
                <div className="card-dark p-5 card-hover group cursor-pointer">
                  <div className="flex items-center gap-4">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold flex-shrink-0"
                      style={{ background: `linear-gradient(135deg, ${color}40, ${color}20)`, border: `1px solid ${color}30` }}
                    >
                      {(timeline.identity?.name || 'A')[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-white font-semibold">{timeline.identity?.name || timeline.alternateName}</h3>
                      <p className="text-white/40 text-sm">{timeline.career} · {timeline.location}</p>
                      <p className="text-white/25 text-xs mt-0.5 italic">{timeline.title}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-white/20 group-hover:text-violet-400 flex-shrink-0 transition-colors" />
                  </div>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>

      <div className="text-center pt-4">
        <p className="text-white/30 text-sm mb-4">Want to chat with a different alternate life?</p>
        <Link href="/simulate">
          <Button variant="secondary">
            <Sparkles className="w-4 h-4" />
            Create a New Simulation
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
