import React, { useMemo, useState } from 'react';
import { ArrowLeft, ChefHat, Flame, LogOut, Save, ShieldCheck, UserCircle2 } from 'lucide-react';

interface UserProfile {
  name: string;
  email: string;
  spiceLevel: number;
  skillLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  dietMode: 'Any' | 'Vegetarian' | 'High Protein' | 'Low Carb';
}

interface Props {
  user: UserProfile;
  onBack: () => void;
  onSaveProfile: (nextUser: UserProfile) => void;
  onSignOut: () => void;
}

const ProfilePage: React.FC<Props> = ({ user, onBack, onSaveProfile, onSignOut }) => {
  const [draft, setDraft] = useState<UserProfile>(user);
  const [savedMessage, setSavedMessage] = useState<string>('');

  const profileStrength = useMemo(() => {
    let score = 30;
    if (draft.name.trim().length >= 2) score += 20;
    if (draft.email.includes('@')) score += 20;
    score += Math.round((draft.spiceLevel / 10) * 20);
    if (draft.skillLevel !== 'Beginner') score += 5;
    if (draft.dietMode !== 'Any') score += 5;
    return Math.min(score, 100);
  }, [draft]);

  const handleSave = () => {
    onSaveProfile(draft);
    setSavedMessage('Profile saved locally.');
    window.setTimeout(() => setSavedMessage(''), 2200);
  };

  return (
    <section className="w-full max-w-3xl mx-auto space-y-6">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <div className="glass rounded-3xl border border-white/10 p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
            <UserCircle2 className="w-8 h-8 text-amber-400" />
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold">{draft.name}</h2>
            <p className="text-slate-400">{draft.email}</p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <StatCard label="Skill" value={draft.skillLevel} icon={<ChefHat className="w-4 h-4" />} />
          <StatCard label="Spice" value={`${draft.spiceLevel}/10`} icon={<Flame className="w-4 h-4" />} />
          <StatCard label="Profile" value={`${profileStrength}%`} icon={<ShieldCheck className="w-4 h-4" />} />
        </div>

        <div className="mt-6">
          <div className="flex justify-between text-xs uppercase tracking-[0.16em] text-slate-400">
            <span>Profile Strength</span>
            <span>{profileStrength}%</span>
          </div>
          <div className="mt-2 h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-300"
              style={{ width: `${profileStrength}%` }}
            />
          </div>
        </div>
      </div>

      <div className="glass rounded-3xl border border-white/10 p-6 sm:p-8 space-y-5">
        <h3 className="text-xl font-semibold">Edit Preferences</h3>

        <label className="block">
          <span className="text-sm text-slate-300">Display Name</span>
          <input
            type="text"
            value={draft.name}
            onChange={(event) => setDraft((prev) => ({ ...prev, name: event.target.value }))}
            className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3"
          />
        </label>

        <label className="block">
          <span className="text-sm text-slate-300">Email</span>
          <input
            type="email"
            value={draft.email}
            onChange={(event) => setDraft((prev) => ({ ...prev, email: event.target.value }))}
            className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3"
          />
        </label>

        <div>
          <div className="flex justify-between text-sm text-slate-300">
            <span>Spice Tolerance</span>
            <span>{draft.spiceLevel}/10</span>
          </div>
          <input
            type="range"
            min={0}
            max={10}
            value={draft.spiceLevel}
            onChange={(event) => setDraft((prev) => ({ ...prev, spiceLevel: Number(event.target.value) }))}
            className="w-full mt-3"
          />
        </div>

        <div>
          <p className="text-sm text-slate-300 mb-2">Cooking Skill</p>
          <div className="grid grid-cols-3 gap-2">
            {(['Beginner', 'Intermediate', 'Advanced'] as const).map((level) => (
              <button
                key={level}
                onClick={() => setDraft((prev) => ({ ...prev, skillLevel: level }))}
                className={`rounded-xl px-3 py-2 text-sm border transition-colors ${
                  draft.skillLevel === level
                    ? 'border-amber-500/60 bg-amber-600/20 text-amber-300'
                    : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm text-slate-300 mb-2">Diet Mode</p>
          <div className="grid grid-cols-2 gap-2">
            {(['Any', 'Vegetarian', 'High Protein', 'Low Carb'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setDraft((prev) => ({ ...prev, dietMode: mode }))}
                className={`rounded-xl px-3 py-2 text-sm border transition-colors ${
                  draft.dietMode === mode
                    ? 'border-amber-500/60 bg-amber-600/20 text-amber-300'
                    : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            onClick={handleSave}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-600 to-orange-600 px-4 py-3 font-semibold"
          >
            <Save className="w-4 h-4" />
            Save Profile
          </button>

          <button
            onClick={onSignOut}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-rose-500/40 bg-rose-900/20 text-rose-200 px-4 py-3 font-semibold"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>

        {savedMessage && (
          <p className="text-sm text-emerald-300">{savedMessage}</p>
        )}
      </div>
    </section>
  );
};

const StatCard = ({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) => (
  <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
    <div className="text-xs uppercase tracking-[0.16em] text-slate-400 flex items-center gap-2">
      {icon}
      {label}
    </div>
    <div className="mt-1 text-lg font-semibold">{value}</div>
  </div>
);

export default ProfilePage;
