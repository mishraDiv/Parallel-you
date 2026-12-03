'use client';

import { useState, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  GitBranch,
  Info,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DEMO_SIMULATIONS, DEMO_TIMELINES } from '@/lib/demo-data';
import { getTimelineColor } from '@/lib/utils';
import Link from 'next/link';

interface MapNode {
  id: string;
  label: string;
  sublabel?: string;
  color: string;
  x: number;
  y: number;
  type: 'root' | 'decision' | 'timeline' | 'event';
}

interface MapEdge {
  id: string;
  from: string;
  to: string;
  color: string;
}

function MultiverseCanvas({
  nodes,
  edges,
  selectedId,
  onSelect,
}: {
  nodes: MapNode[];
  edges: MapEdge[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const svgWidth = 900;
  const svgHeight = 600;

  return (
    <div className="relative overflow-hidden rounded-2xl bg-midnight-900/60 border border-white/5">
      <svg width="100%" viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="block">
        {/* Background grid */}
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
          </pattern>
          {edges.map((edge) => (
            <marker key={`marker-${edge.id}`} id={`arrowhead-${edge.id}`} markerWidth="6" markerHeight="4" refX="6" refY="2" orient="auto">
              <polygon points="0 0, 6 2, 0 4" fill={edge.color + '80'} />
            </marker>
          ))}
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />

        {/* Edges */}
        {edges.map((edge) => {
          const fromNode = nodes.find((n) => n.id === edge.from);
          const toNode = nodes.find((n) => n.id === edge.to);
          if (!fromNode || !toNode) return null;

          const cx = (fromNode.x + toNode.x) / 2;
          const cy = (fromNode.y + toNode.y) / 2 - 40;

          return (
            <g key={edge.id}>
              <path
                d={`M ${fromNode.x} ${fromNode.y} Q ${cx} ${cy} ${toNode.x} ${toNode.y}`}
                fill="none"
                stroke={edge.color + '40'}
                strokeWidth="2"
                strokeDasharray="6 4"
                markerEnd={`url(#arrowhead-${edge.id})`}
              />
              <path
                d={`M ${fromNode.x} ${fromNode.y} Q ${cx} ${cy} ${toNode.x} ${toNode.y}`}
                fill="none"
                stroke={edge.color + '20'}
                strokeWidth="6"
              />
            </g>
          );
        })}

        {/* Nodes */}
        {nodes.map((node) => {
          const isSelected = selectedId === node.id;
          const isRoot = node.type === 'root';
          const radius = isRoot ? 36 : node.type === 'decision' ? 28 : 24;

          return (
            <g
              key={node.id}
              transform={`translate(${node.x}, ${node.y})`}
              onClick={() => onSelect(node.id)}
              style={{ cursor: 'pointer' }}
            >
              {/* Glow */}
              {isSelected && (
                <circle r={radius + 12} fill={node.color + '15'} />
              )}

              {/* Outer ring */}
              <circle
                r={radius + 4}
                fill="none"
                stroke={node.color + (isSelected ? '60' : '20')}
                strokeWidth="1"
                strokeDasharray={isRoot ? undefined : '4 3'}
              />

              {/* Main circle */}
              <circle
                r={radius}
                fill={`url(#grad-${node.id})`}
                stroke={node.color + (isSelected ? '80' : '40')}
                strokeWidth="1.5"
              />

              <defs>
                <radialGradient id={`grad-${node.id}`}>
                  <stop offset="0%" stopColor={node.color + '40'} />
                  <stop offset="100%" stopColor={node.color + '10'} />
                </radialGradient>
              </defs>

              {/* Icon/text */}
              {isRoot ? (
                <text
                  textAnchor="middle"
                  dy=".35em"
                  fill={node.color}
                  fontSize="10"
                  fontWeight="bold"
                  fontFamily="Inter, sans-serif"
                >
                  YOU
                </text>
              ) : node.type === 'decision' ? (
                <text textAnchor="middle" dy=".35em" fill={node.color} fontSize="14">
                  ?
                </text>
              ) : (
                <text textAnchor="middle" dy=".35em" fill={node.color} fontSize="9" fontWeight="600" fontFamily="Inter, sans-serif">
                  {String.fromCharCode(65 + nodes.filter((n) => n.type === 'timeline').indexOf(node))}
                </text>
              )}

              {/* Label */}
              <text
                textAnchor="middle"
                y={radius + 16}
                fill="white"
                fillOpacity={isSelected ? 0.9 : 0.6}
                fontSize="9"
                fontFamily="Inter, sans-serif"
                fontWeight={isSelected ? '600' : '400'}
              >
                {node.label.length > 18 ? node.label.slice(0, 18) + '…' : node.label}
              </text>

              {node.sublabel && (
                <text
                  textAnchor="middle"
                  y={radius + 28}
                  fill="white"
                  fillOpacity="0.3"
                  fontSize="7"
                  fontFamily="Inter, sans-serif"
                >
                  {node.sublabel.length > 22 ? node.sublabel.slice(0, 22) + '…' : node.sublabel}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function MultiversePage() {
  const [selectedId, setSelectedId] = useState<string | null>('root');

  const nodes: MapNode[] = useMemo(() => {
    const timelines = DEMO_TIMELINES;
    const baseNodes: MapNode[] = [
      { id: 'root', label: 'Your Current Life', sublabel: 'The path you chose', color: '#8b5cf6', x: 450, y: 80, type: 'root' },
      { id: 'decision', label: 'The Decision', sublabel: DEMO_SIMULATIONS[0]?.question?.slice(0, 30) || 'What if...', color: '#6366f1', x: 450, y: 200, type: 'decision' },
    ];

    const timelineNodes: MapNode[] = timelines.map((t, i) => {
      const count = timelines.length;
      const spread = 700;
      const x = 450 + ((i - (count - 1) / 2) * (spread / (count - 1 || 1)));
      return {
        id: t.id,
        label: t.title,
        sublabel: t.career,
        color: getTimelineColor(t.colorScheme),
        x,
        y: 350,
        type: 'timeline',
      };
    });

    return [...baseNodes, ...timelineNodes];
  }, []);

  const edges: MapEdge[] = useMemo(() => {
    const timelines = DEMO_TIMELINES;
    return [
      { id: 'e-root-decision', from: 'root', to: 'decision', color: '#8b5cf6' },
      ...timelines.map((t) => ({
        id: `e-decision-${t.id}`,
        from: 'decision',
        to: t.id,
        color: getTimelineColor(t.colorScheme),
      })),
    ];
  }, []);

  const selectedNode = nodes.find((n) => n.id === selectedId);
  const selectedTimeline = DEMO_TIMELINES.find((t) => t.id === selectedId);

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <div className="flex items-center gap-2 mb-2">
            <GitBranch className="w-5 h-5 text-violet-400" />
            <h1 className="text-2xl font-bold text-white">Multiverse Map</h1>
          </div>
          <p className="text-white/40 text-sm">
            Your branching life timelines, visualized. Click any node to explore.
          </p>
        </div>
        <div className="flex items-center gap-2 p-3 rounded-xl bg-amber-500/5 border border-amber-500/15">
          <Info className="w-3.5 h-3.5 text-amber-400/60 flex-shrink-0" />
          <p className="text-amber-300/50 text-xs">AI-generated simulations — not real predictions</p>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Map */}
        <div className="xl:col-span-2">
          <MultiverseCanvas
            nodes={nodes}
            edges={edges}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
          <p className="text-white/20 text-xs text-center mt-2">
            Click nodes to explore · Connect a database for personalized maps
          </p>
        </div>

        {/* Detail panel */}
        <div className="space-y-4">
          {selectedTimeline ? (
            <motion.div
              key={selectedTimeline.id}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              className="card-dark p-6 space-y-4"
            >
              <div className="flex items-start gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0"
                  style={{
                    background: `linear-gradient(135deg, ${getTimelineColor(selectedTimeline.colorScheme)}40, ${getTimelineColor(selectedTimeline.colorScheme)}20)`,
                    border: `1px solid ${getTimelineColor(selectedTimeline.colorScheme)}30`,
                    color: getTimelineColor(selectedTimeline.colorScheme),
                  }}
                >
                  {selectedTimeline.title[0]}
                </div>
                <div>
                  <h3 className="text-white font-semibold">{selectedTimeline.title}</h3>
                  <p className="text-white/40 text-xs">{selectedTimeline.tagline}</p>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-white/30 w-16">Career</span>
                  <span className="text-white/70">{selectedTimeline.career}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-white/30 w-16">Location</span>
                  <span className="text-white/70">{selectedTimeline.location}</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-white/30 w-16">Events</span>
                  <span className="text-white/70">{selectedTimeline.events?.length || 0} milestones</span>
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <Link href={`/simulation/demo-sim-1`}>
                  <Button variant="secondary" size="sm" className="w-full">View Full Timeline</Button>
                </Link>
                <Link href={`/chat/${selectedTimeline.id}`}>
                  <Button size="sm" className="w-full">Chat With This Self</Button>
                </Link>
              </div>
            </motion.div>
          ) : selectedNode?.type === 'root' ? (
            <div className="card-dark p-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-violet-500/20 border border-violet-500/30 flex items-center justify-center mx-auto">
                <Sparkles className="w-6 h-6 text-violet-400" />
              </div>
              <h3 className="text-white font-semibold">Your Current Life</h3>
              <p className="text-white/40 text-sm">
                This is your starting point. The decision node branches into alternate possibilities.
              </p>
              <Link href="/simulate">
                <Button size="sm" className="w-full">Create New Simulation</Button>
              </Link>
            </div>
          ) : (
            <div className="card-dark p-6 text-center">
              <p className="text-white/40 text-sm">Select a timeline node to explore it</p>
            </div>
          )}

          {/* Legend */}
          <div className="card-dark p-4 space-y-3">
            <h3 className="text-white/60 text-xs font-medium uppercase tracking-wider">Map Legend</h3>
            {[
              { color: '#8b5cf6', label: 'Your current life (root)' },
              { color: '#6366f1', label: 'Decision point' },
              { color: '#06b6d4', label: 'Alternate timeline' },
            ].map(({ color, label }) => (
              <div key={label} className="flex items-center gap-2.5 text-xs text-white/40">
                <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
                {label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
