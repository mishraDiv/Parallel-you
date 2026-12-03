'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { motion } from 'framer-motion';
import { User, Save, Plus, X, MapPin, Briefcase, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

function TagInput({ label, value, onChange, placeholder }: {
  label: string;
  value: string[];
  onChange: (v: string[]) => void;
  placeholder: string;
}) {
  const [input, setInput] = useState('');

  function add(tag: string) {
    const t = tag.trim();
    if (t && !value.includes(t)) onChange([...value, t]);
    setInput('');
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-white/70">{label}</label>
      <div className="bg-midnight-800/80 border border-white/10 rounded-xl p-3 focus-within:border-violet-500/50 transition-all">
        <div className="flex flex-wrap gap-2 mb-2">
          {value.map((t) => (
            <span key={t} className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-violet-500/20 border border-violet-500/30 text-violet-300 text-xs">
              {t}
              <button onClick={() => onChange(value.filter((v) => v !== t))}><X className="w-3 h-3" /></button>
            </span>
          ))}
        </div>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(input); } }}
          placeholder={placeholder}
          className="w-full bg-transparent outline-none text-white placeholder:text-white/20 text-sm"
        />
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState({
    nickname: '', ageRange: '', education: '', occupation: '',
    currentLocation: '', dreamLocation: '',
    skills: [] as string[], interests: [] as string[],
    ambitions: [] as string[], lifeGoals: [] as string[],
  });

  useEffect(() => {
    fetch('/api/profile')
      .then((r) => r.json())
      .then((data) => {
        if (data.profile) setProfile({ ...profile, ...data.profile });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  async function save() {
    setSaving(true);
    try {
      await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...profile, onboardingDone: true }),
      });
      toast.success('Profile updated!');
    } catch {
      toast.error('Failed to save profile');
    } finally {
      setSaving(false);
    }
  }

  function update<K extends keyof typeof profile>(k: K, v: typeof profile[K]) {
    setProfile((p) => ({ ...p, [k]: v }));
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-8 space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-2 mb-2">
          <User className="w-5 h-5 text-violet-400" />
          <h1 className="text-2xl font-bold text-white">Your Profile</h1>
        </div>
        <p className="text-white/40 text-sm">
          This information personalizes your life simulations.
        </p>
      </motion.div>

      {/* Avatar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card-dark p-6"
      >
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-600 flex items-center justify-center text-2xl font-bold text-white">
            {(session?.user?.name || session?.user?.email || 'U')[0].toUpperCase()}
          </div>
          <div>
            <h2 className="text-white font-semibold">{session?.user?.name || 'Your Account'}</h2>
            <p className="text-white/40 text-sm">{session?.user?.email}</p>
          </div>
        </div>
      </motion.div>

      {/* Basic info */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card-dark p-6 space-y-5">
        <h2 className="text-white font-semibold flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-violet-400" /> Basic Info
        </h2>
        <Input label="Nickname" value={profile.nickname} onChange={(e) => update('nickname', e.target.value)} placeholder="What should we call you?" />
        <div className="grid grid-cols-2 gap-4">
          <Input label="Age Range" value={profile.ageRange} onChange={(e) => update('ageRange', e.target.value)} placeholder="e.g. 25-30" />
          <Input label="Education" value={profile.education} onChange={(e) => update('education', e.target.value)} placeholder="Highest level" />
        </div>
      </motion.div>

      {/* Career */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card-dark p-6 space-y-5">
        <h2 className="text-white font-semibold flex items-center gap-2">
          <Briefcase className="w-4 h-4 text-cyan-400" /> Career
        </h2>
        <Input label="Current Occupation" value={profile.occupation} onChange={(e) => update('occupation', e.target.value)} placeholder="e.g. Software Engineer" />
        <TagInput label="Skills" value={profile.skills} onChange={(v) => update('skills', v)} placeholder="Type a skill, press Enter" />
      </motion.div>

      {/* Location */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="card-dark p-6 space-y-5">
        <h2 className="text-white font-semibold flex items-center gap-2">
          <MapPin className="w-4 h-4 text-emerald-400" /> Location
        </h2>
        <div className="grid grid-cols-2 gap-4">
          <Input label="Current Location" value={profile.currentLocation} onChange={(e) => update('currentLocation', e.target.value)} placeholder="City, Country" />
          <Input label="Dream Location" value={profile.dreamLocation} onChange={(e) => update('dreamLocation', e.target.value)} placeholder="Where you'd love to live" />
        </div>
      </motion.div>

      {/* Interests & Goals */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="card-dark p-6 space-y-5">
        <h2 className="text-white font-semibold">Interests & Goals</h2>
        <TagInput label="Interests" value={profile.interests} onChange={(v) => update('interests', v)} placeholder="Type an interest, press Enter" />
        <TagInput label="Ambitions" value={profile.ambitions} onChange={(v) => update('ambitions', v)} placeholder="What do you want to achieve?" />
        <TagInput label="Life Goals" value={profile.lifeGoals} onChange={(v) => update('lifeGoals', v)} placeholder="What matters most?" />
      </motion.div>

      <Button onClick={save} loading={saving} size="lg" className="w-full">
        <Save className="w-4 h-4" />
        Save Profile
      </Button>
    </div>
  );
}
