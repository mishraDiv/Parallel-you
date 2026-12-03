'use client';

import { useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { motion } from 'framer-motion';
import { Settings, Bell, Eye, Moon, Trash2, LogOut, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

function SettingRow({ label, description, children }: {
  label: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-4 border-b border-white/5 last:border-0">
      <div>
        <p className="text-white font-medium text-sm">{label}</p>
        <p className="text-white/40 text-xs mt-0.5">{description}</p>
      </div>
      {children}
    </div>
  );
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${checked ? 'bg-violet-600' : 'bg-white/15'}`}
    >
      <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${checked ? 'translate-x-4.5' : 'translate-x-0.5'}`} />
    </button>
  );
}

export default function SettingsPage() {
  const { data: session } = useSession();
  const [settings, setSettings] = useState({
    emailNotifications: true,
    dailyPossibility: true,
    privacyMode: false,
  });

  function toggle(key: keyof typeof settings) {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
    toast.success('Setting updated');
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-8 space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-2 mb-2">
          <Settings className="w-5 h-5 text-violet-400" />
          <h1 className="text-2xl font-bold text-white">Settings</h1>
        </div>
      </motion.div>

      {/* Account */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card-dark p-6">
        <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
          <Shield className="w-4 h-4 text-violet-400" /> Account
        </h2>
        <SettingRow label="Email" description="Your account email address">
          <span className="text-white/50 text-sm">{session?.user?.email}</span>
        </SettingRow>
        <SettingRow label="Account created" description="When you joined Parallel You">
          <span className="text-white/50 text-sm">Recently</span>
        </SettingRow>
      </motion.div>

      {/* Notifications */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card-dark p-6">
        <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
          <Bell className="w-4 h-4 text-cyan-400" /> Notifications
        </h2>
        <SettingRow label="Email notifications" description="Receive updates and new feature announcements">
          <Toggle checked={settings.emailNotifications} onChange={() => toggle('emailNotifications')} />
        </SettingRow>
        <SettingRow label="Daily Possibility" description="Get a new 'what if' question every day">
          <Toggle checked={settings.dailyPossibility} onChange={() => toggle('dailyPossibility')} />
        </SettingRow>
      </motion.div>

      {/* Privacy */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card-dark p-6">
        <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
          <Eye className="w-4 h-4 text-emerald-400" /> Privacy
        </h2>
        <SettingRow label="Privacy mode" description="Prevent your simulations from being used in aggregate analytics">
          <Toggle checked={settings.privacyMode} onChange={() => toggle('privacyMode')} />
        </SettingRow>
      </motion.div>

      {/* Danger zone */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-6">
        <h2 className="text-rose-400 font-semibold mb-4 flex items-center gap-2">
          <Trash2 className="w-4 h-4" /> Danger Zone
        </h2>
        <SettingRow label="Delete account" description="Permanently delete your account and all data. This cannot be undone.">
          <Button
            variant="destructive"
            size="sm"
            onClick={() => toast.error('Contact support to delete your account')}
          >
            Delete
          </Button>
        </SettingRow>
      </motion.div>

      {/* Sign out */}
      <Button
        variant="secondary"
        className="w-full"
        onClick={() => signOut({ callbackUrl: '/' })}
        leftIcon={<LogOut className="w-4 h-4" />}
      >
        Sign Out
      </Button>
    </div>
  );
}
