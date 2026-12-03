'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ArrowRight, ArrowLeft, CheckCircle, Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

const STEPS = [
  {
    id: 'basics',
    title: "Let's get to know you",
    subtitle: "This helps personalize your alternate life simulations.",
    emoji: '👋',
  },
  {
    id: 'work',
    title: "Your professional life",
    subtitle: "Tell us about your career and skills.",
    emoji: '💼',
  },
  {
    id: 'interests',
    title: "What drives you",
    subtitle: "Your interests, passions, and dreams.",
    emoji: '✨',
  },
  {
    id: 'goals',
    title: "Where you want to go",
    subtitle: "Life goals and aspirations.",
    emoji: '🚀',
  },
];

const AGE_RANGES = ['Under 20', '20-25', '25-30', '30-35', '35-40', '40-50', '50+'];
const EDUCATION_OPTIONS = ["High school", "Some college", "Bachelor's", "Master's", "PhD", "Professional degree", "Vocational/Trade"];

function TagInput({
  label,
  value,
  onChange,
  placeholder,
  suggestions,
}: {
  label: string;
  value: string[];
  onChange: (val: string[]) => void;
  placeholder: string;
  suggestions?: string[];
}) {
  const [input, setInput] = useState('');

  function add(tag: string) {
    const trimmed = tag.trim();
    if (trimmed && !value.includes(trimmed) && value.length < 10) {
      onChange([...value, trimmed]);
      setInput('');
    }
  }

  function remove(tag: string) {
    onChange(value.filter((v) => v !== tag));
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-white/70">{label}</label>
      <div className="bg-midnight-800/80 border border-white/10 rounded-xl p-3 focus-within:border-violet-500/50 transition-all">
        <div className="flex flex-wrap gap-2 mb-2">
          {value.map((tag) => (
            <span key={tag} className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-violet-500/20 border border-violet-500/30 text-violet-300 text-xs">
              {tag}
              <button onClick={() => remove(tag)} className="hover:text-white transition-colors">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault();
              add(input);
            }
          }}
          placeholder={value.length === 0 ? placeholder : 'Add more...'}
          className="w-full bg-transparent outline-none text-white placeholder:text-white/20 text-sm"
        />
      </div>
      {suggestions && (
        <div className="flex flex-wrap gap-1.5">
          {suggestions.filter((s) => !value.includes(s)).slice(0, 6).map((s) => (
            <button
              key={s}
              onClick={() => add(s)}
              className="text-xs px-2.5 py-1 rounded-full bg-white/5 border border-white/5 text-white/40 hover:border-violet-500/20 hover:text-violet-300 transition-all flex items-center gap-1"
            >
              <Plus className="w-2.5 h-2.5" />
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function OnboardingPage() {
  const router = useRouter();
  const { data: session } = useSession();

  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);

  const [profile, setProfile] = useState({
    nickname: '',
    ageRange: '',
    education: '',
    occupation: '',
    currentLocation: '',
    dreamLocation: '',
    skills: [] as string[],
    interests: [] as string[],
    ambitions: [] as string[],
    lifeGoals: [] as string[],
  });

  function update<K extends keyof typeof profile>(key: K, value: typeof profile[K]) {
    setProfile((prev) => ({ ...prev, [key]: value }));
  }

  async function handleFinish() {
    setSaving(true);
    try {
      await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...profile, onboardingDone: true }),
      });
      toast.success("Profile saved! Let's explore your alternate lives.");
      router.push('/dashboard');
    } catch {
      toast.error('Failed to save profile, but you can continue.');
      router.push('/dashboard');
    } finally {
      setSaving(false);
    }
  }

  const stepData = STEPS[step];
  const isLast = step === STEPS.length - 1;

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-12">
      {/* Background */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-cyan-600/8 rounded-full blur-[100px]" />

      <div className="w-full max-w-lg relative">
        {/* Progress */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-600 to-cyan-600 flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="text-white/60 text-sm font-medium">Profile Setup</span>
            </div>
            <span className="text-white/30 text-sm">
              {step + 1} of {STEPS.length}
            </span>
          </div>
          <div className="w-full h-1 bg-white/5 rounded-full">
            <div
              className="h-full bg-gradient-to-r from-violet-600 to-cyan-500 rounded-full transition-all duration-500"
              style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Step */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.3 }}
            className="card-dark p-8 space-y-6"
          >
            <div>
              <span className="text-3xl mb-3 block">{stepData.emoji}</span>
              <h2 className="text-2xl font-bold text-white mb-1">{stepData.title}</h2>
              <p className="text-white/40 text-sm">{stepData.subtitle}</p>
            </div>

            {step === 0 && (
              <div className="space-y-5">
                <Input
                  label="Preferred nickname (optional)"
                  placeholder="What should we call you?"
                  value={profile.nickname}
                  onChange={(e) => update('nickname', e.target.value)}
                />

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-white/70">Age Range</label>
                  <div className="flex flex-wrap gap-2">
                    {AGE_RANGES.map((range) => (
                      <button
                        key={range}
                        onClick={() => update('ageRange', range)}
                        className={`px-3 py-1.5 rounded-lg text-sm border transition-all ${
                          profile.ageRange === range
                            ? 'bg-violet-500/20 border-violet-500/40 text-violet-300'
                            : 'bg-white/3 border-white/5 text-white/40 hover:border-white/20'
                        }`}
                      >
                        {range}
                      </button>
                    ))}
                  </div>
                </div>

                <Input
                  label="Current location"
                  placeholder="City, Country"
                  value={profile.currentLocation}
                  onChange={(e) => update('currentLocation', e.target.value)}
                />

                <Input
                  label="Dream location (optional)"
                  placeholder="Where you'd love to live"
                  value={profile.dreamLocation}
                  onChange={(e) => update('dreamLocation', e.target.value)}
                />
              </div>
            )}

            {step === 1 && (
              <div className="space-y-5">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-white/70">Highest Education</label>
                  <div className="flex flex-wrap gap-2">
                    {EDUCATION_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => update('education', opt)}
                        className={`px-3 py-1.5 rounded-lg text-sm border transition-all ${
                          profile.education === opt
                            ? 'bg-violet-500/20 border-violet-500/40 text-violet-300'
                            : 'bg-white/3 border-white/5 text-white/40 hover:border-white/20'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <Input
                  label="Current occupation"
                  placeholder="e.g., Software Engineer, Teacher, Student"
                  value={profile.occupation}
                  onChange={(e) => update('occupation', e.target.value)}
                />

                <TagInput
                  label="Your skills"
                  value={profile.skills}
                  onChange={(v) => update('skills', v)}
                  placeholder="Type a skill and press Enter..."
                  suggestions={['Programming', 'Design', 'Writing', 'Marketing', 'Leadership', 'Data Analysis', 'Public Speaking', 'Languages']}
                />
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <TagInput
                  label="Interests & passions"
                  value={profile.interests}
                  onChange={(v) => update('interests', v)}
                  placeholder="Type an interest and press Enter..."
                  suggestions={['Travel', 'Music', 'Technology', 'Art', 'Sports', 'Reading', 'Cooking', 'Photography', 'Gaming', 'Fitness']}
                />

                <TagInput
                  label="Ambitions"
                  value={profile.ambitions}
                  onChange={(v) => update('ambitions', v)}
                  placeholder="What do you want to achieve?"
                  suggestions={['Start a company', 'Live abroad', 'Write a book', 'Financial freedom', 'Creative career', 'Make an impact']}
                />
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <TagInput
                  label="Life goals"
                  value={profile.lifeGoals}
                  onChange={(v) => update('lifeGoals', v)}
                  placeholder="What matters most to you?"
                  suggestions={['Work-life balance', 'Deep relationships', 'Financial security', 'Personal growth', 'Creative expression', 'Adventure', 'Legacy', 'Health']}
                />

                <div className="p-4 rounded-xl bg-violet-500/10 border border-violet-500/20">
                  <p className="text-violet-300 text-sm font-medium mb-1">🎉 You're almost ready!</p>
                  <p className="text-violet-300/60 text-xs">
                    Your profile helps personalize simulations. You can always edit it later in Settings.
                    Nothing you enter here is mandatory.
                  </p>
                </div>
              </div>
            )}

            {/* Navigation */}
            <div className="flex items-center justify-between pt-2">
              <Button
                variant="ghost"
                onClick={() => step === 0 ? router.push('/dashboard') : setStep(step - 1)}
                size="sm"
              >
                <ArrowLeft className="w-4 h-4" />
                {step === 0 ? 'Skip' : 'Back'}
              </Button>

              {isLast ? (
                <Button onClick={handleFinish} loading={saving}>
                  <CheckCircle className="w-4 h-4" />
                  Complete Setup
                </Button>
              ) : (
                <Button onClick={() => setStep(step + 1)}>
                  Continue
                  <ArrowRight className="w-4 h-4" />
                </Button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
