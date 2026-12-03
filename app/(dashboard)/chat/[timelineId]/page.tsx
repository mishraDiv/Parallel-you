'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Send, Info, Sparkles, User, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LoadingDots } from '@/components/ui/loading';
import { toast } from 'sonner';
import { DEMO_TIMELINES } from '@/lib/demo-data';
import { getTemporaryTimeline } from '@/lib/local-simulations';
import { getTimelineColor, formatRelativeTime } from '@/lib/utils';
import type { Timeline } from '@/types';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

const STARTER_PROMPTS = [
  "Are you happy with the decision you made?",
  "What was the hardest part of this life?",
  "Do you ever wonder about the other path?",
  "What would you tell your younger self?",
  "What surprised you most about how things turned out?",
];

export default function ChatPage() {
  const params = useParams();
  const router = useRouter();
  const timelineId = params.timelineId as string;

  const [timeline, setTimeline] = useState<Timeline | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const temporaryTimeline = getTemporaryTimeline(timelineId);
    if (temporaryTimeline) {
      setTimeline(temporaryTimeline);
      return;
    }

    // Load timeline
    const demo = DEMO_TIMELINES.find((t) => t.id === timelineId);
    if (demo) {
      setTimeline(demo as unknown as Timeline);
      return;
    }

    // Load from API
    fetch(`/api/timeline/${timelineId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.timeline) setTimeline(data.timeline);
        else setTimeline(DEMO_TIMELINES[0] as unknown as Timeline);
      })
      .catch(() => setTimeline(DEMO_TIMELINES[0] as unknown as Timeline));
  }, [timelineId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function sendMessage(text: string) {
    const userMessage = text.trim();
    if (!userMessage || sending) return;

    setInput('');
    setSending(true);

    // Optimistically add user message
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: userMessage,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          timelineId: timeline?.id || timelineId,
          message: userMessage,
          conversationId,
          conversationHistory: messages.slice(-20).map(({ role, content }) => ({ role, content })),
          timelineContext: timelineId.startsWith('temp-') ? timeline : undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      if (data.conversationId) setConversationId(data.conversationId);

      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.response,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (error) {
      toast.error('Failed to get a response. Please try again.');
      setMessages((prev) => prev.filter((m) => m.id !== userMsg.id));
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  }

  const color = timeline ? getTimelineColor(timeline.colorScheme) : '#8b5cf6';
  const identityName = (timeline?.identity as { name?: string } | null)?.name || 'Your Alternate Self';
  const identityTitle = (timeline?.identity as { title?: string } | null)?.title || timeline?.career || 'Alternate You';

  return (
    <div className="max-w-3xl mx-auto px-6 py-6 h-[calc(100vh-4rem)] flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => router.back()}
          className="p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
            style={{ background: `linear-gradient(135deg, ${color}60, ${color}30)`, border: `1px solid ${color}40` }}
          >
            {identityName[0]}
          </div>
          <div className="min-w-0">
            <h1 className="text-white font-semibold text-sm truncate">{identityName}</h1>
            <p className="text-white/40 text-xs truncate">{identityTitle}</p>
          </div>
          <div className="flex items-center gap-1 ml-auto">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-emerald-400 text-xs">In character</span>
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="mb-4 flex items-start gap-2 p-3 rounded-xl bg-amber-500/5 border border-amber-500/15">
        <Info className="w-3.5 h-3.5 text-amber-400/60 flex-shrink-0 mt-0.5" />
        <p className="text-amber-300/50 text-xs">
          This is an AI portrayal of a fictional alternate self — a creative simulation, not a real person.
        </p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 pb-4 pr-1">
        {messages.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-8 space-y-6"
          >
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold mx-auto"
              style={{ background: `linear-gradient(135deg, ${color}40, ${color}20)`, border: `1px solid ${color}30` }}
            >
              <Sparkles className="w-7 h-7" style={{ color }} />
            </div>
            <div>
              <h3 className="text-white font-semibold mb-1">Conversation with {identityName}</h3>
              <p className="text-white/40 text-sm max-w-sm mx-auto">
                You can ask anything about their life, decisions, feelings, or experiences.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 justify-center">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => sendMessage(prompt)}
                  className="text-xs px-3 py-2 rounded-xl bg-white/5 border border-white/5 text-white/50 hover:text-white/80 hover:border-violet-500/20 hover:bg-violet-500/5 transition-all"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {message.role === 'assistant' && (
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-1"
                  style={{ background: `linear-gradient(135deg, ${color}40, ${color}20)`, border: `1px solid ${color}30` }}
                >
                  {identityName[0]}
                </div>
              )}
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                  message.role === 'user'
                    ? 'bg-violet-600/30 border border-violet-500/30 text-white'
                    : 'bg-midnight-800/60 border border-white/5 text-white/80'
                }`}
              >
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
              </div>
              {message.role === 'user' && (
                <div className="w-8 h-8 rounded-full bg-white/10 border border-white/10 flex items-center justify-center flex-shrink-0 mt-1">
                  <User className="w-4 h-4 text-white/60" />
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {sending && (
          <div className="flex gap-3 justify-start">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
              style={{ background: `linear-gradient(135deg, ${color}40, ${color}20)`, border: `1px solid ${color}30` }}
            >
              {identityName[0]}
            </div>
            <div className="bg-midnight-800/60 border border-white/5 rounded-2xl px-4 py-3">
              <LoadingDots />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="flex gap-3 mt-auto pt-4 border-t border-white/5">
        <textarea
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              sendMessage(input);
            }
          }}
          placeholder="Ask your alternate self anything..."
          rows={1}
          disabled={sending}
          className="flex-1 bg-midnight-800/80 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/20 text-sm resize-none outline-none focus:border-violet-500/50 transition-all disabled:opacity-50"
          style={{ minHeight: '44px', maxHeight: '120px' }}
        />
        <Button
          onClick={() => sendMessage(input)}
          disabled={!input.trim() || sending}
          size="icon"
          className="flex-shrink-0"
        >
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
