'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { GitBranch, Plus, Clock, Zap, ChevronRight, Trash2, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SkeletonCard } from '@/components/ui/loading';
import { formatRelativeTime, truncate } from '@/lib/utils';
import { DEMO_SIMULATIONS } from '@/lib/demo-data';
import { getTemporarySimulations } from '@/lib/local-simulations';
import type { Simulation } from '@/types';

export default function SimulationsPage() {
  const [simulations, setSimulations] = useState<Simulation[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    function withTemporarySimulations(serverSimulations: Simulation[]) {
      try {
        const temporarySimulations = getTemporarySimulations();
        const serverIds = new Set(serverSimulations.map((simulation) => simulation.id));
        return [
          ...temporarySimulations.filter((simulation) => !serverIds.has(simulation.id)),
          ...serverSimulations,
        ];
      } catch (error) {
        console.error('Unable to load locally cached simulations:', error);
        return serverSimulations;
      }
    }

    fetch('/api/simulations')
      .then((r) => r.json())
      .then((data) => setSimulations(withTemporarySimulations(data.simulations || DEMO_SIMULATIONS)))
      .catch((error) => {
        console.error('Unable to load simulations:', error);
        setSimulations(withTemporarySimulations(DEMO_SIMULATIONS));
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = simulations.filter((s) =>
    s.question.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <GitBranch className="w-5 h-5 text-violet-400" />
            All Simulations
          </h1>
          <p className="text-white/40 text-sm mt-1">{simulations.length} alternate life explorations</p>
        </div>
        <Link href="/simulate">
          <Button>
            <Plus className="w-4 h-4" />
            New Simulation
          </Button>
        </Link>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
        <input
          type="text"
          placeholder="Search simulations..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-11 pr-4 py-3 bg-midnight-800/80 border border-white/10 rounded-xl text-white placeholder:text-white/20 text-sm outline-none focus:border-violet-500/50 transition-all"
        />
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <SkeletonCard key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card-dark p-10 text-center">
          <Zap className="w-10 h-10 text-violet-400/50 mx-auto mb-3" />
          <h3 className="text-white font-semibold mb-2">No simulations yet</h3>
          <p className="text-white/40 text-sm mb-6">Create your first "what if" simulation.</p>
          <Link href="/simulate">
            <Button><Plus className="w-4 h-4" />Create First Simulation</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((sim, i) => (
            <motion.div
              key={sim.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Link href={`/simulation/${sim.id}`}>
                <div className="card-dark p-5 card-hover group">
                  <div className="flex items-start gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-medium text-sm leading-snug mb-2 group-hover:text-violet-300 transition-colors">
                        &ldquo;{truncate(sim.question, 100)}&rdquo;
                      </p>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-white/30">
                        <span className="flex items-center gap-1">
                          <GitBranch className="w-3 h-3" />
                          {sim.timelines?.length || 0} timelines
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatRelativeTime(sim.createdAt)}
                        </span>
                        <span className="capitalize px-2 py-0.5 rounded-full bg-white/5 border border-white/5">
                          {sim.scenarioStyle}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/5">
                          {sim.duration}y
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-violet-400 flex-shrink-0 mt-1 transition-colors" />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
