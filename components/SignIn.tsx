import React, { useState } from 'react';
import { ArrowLeft, LogIn } from 'lucide-react';

interface Props {
  onBack: () => void;
  onSignIn: (name: string, email: string) => void;
}

const SignIn: React.FC<Props> = ({ onBack, onSignIn }) => {
  const [name, setName] = useState<string>('Chef Guest');
  const [email, setEmail] = useState<string>('guest@culinarylens.ai');
  const [password, setPassword] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    if (!name.trim() || !email.trim() || !password.trim()) {
      setError('Please fill all fields to sign in.');
      return;
    }

    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    // Simple local sign-in method for quick onboarding.
    onSignIn(name.trim(), email.trim().toLowerCase());
  };

  return (
    <section className="w-full max-w-xl mx-auto glass rounded-3xl border border-white/10 p-6 sm:p-8">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <header className="mb-6">
        <h2 className="text-3xl font-bold">Sign In</h2>
        <p className="text-slate-400 mt-2">Use any name, email, and password to continue.</p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block">
          <span className="text-sm text-slate-300">Display Name</span>
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3"
            placeholder="Chef Guest"
          />
        </label>

        <label className="block">
          <span className="text-sm text-slate-300">Email</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3"
            placeholder="guest@culinarylens.ai"
          />
        </label>

        <label className="block">
          <span className="text-sm text-slate-300">Password</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3"
            placeholder="Enter password"
          />
        </label>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-900/20 px-4 py-3 text-rose-200 text-sm">
            {error}
          </div>
        )}

        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-600 to-orange-600 px-4 py-3 font-semibold"
        >
          <LogIn className="w-4 h-4" />
          Sign In
        </button>
      </form>
    </section>
  );
};

export default SignIn;
