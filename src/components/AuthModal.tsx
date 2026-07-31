import React, { useState } from 'react';
import { AuthMode } from '../types';

interface AuthModalProps {
  mode: AuthMode;
  selectedPlan?: string;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ mode, selectedPlan, onClose }) => {
  const [activeTab, setActiveTab] = useState<'signin' | 'signup'>(
    mode === 'signin' ? 'signin' : 'signup'
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!mode) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-md overflow-hidden rounded-3xl bg-card p-7 text-card-foreground shadow-2xl border border-border"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 grid h-8 w-8 place-items-center rounded-full bg-muted text-muted-foreground hover:text-foreground transition cursor-pointer"
        >
          ✕
        </button>

        {/* Header Logo */}
        <div className="flex items-center gap-2 text-lg font-semibold">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand text-brand-foreground font-bold">
            N
          </span>
          <span>NexusPay</span>
        </div>

        {submitted ? (
          <div className="py-10 text-center">
            <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-emerald-100 text-emerald-600 text-xl font-bold">
              ✓
            </div>
            <h3 className="text-xl font-semibold">
              {activeTab === 'signin' ? 'Welcome back!' : 'Account setup initiated!'}
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {activeTab === 'signin'
                ? 'Redirecting to your NexusPay dashboard...'
                : `Thank you for signing up${selectedPlan ? ` for the ${selectedPlan} plan` : ''}. Check your inbox to confirm your email.`}
            </p>
          </div>
        ) : (
          <>
            {/* Modal Tabs */}
            <div className="mt-6 flex rounded-full bg-muted p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setActiveTab('signin')}
                className={`flex-1 rounded-full py-2 transition cursor-pointer ${
                  activeTab === 'signin'
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('signup')}
                className={`flex-1 rounded-full py-2 transition cursor-pointer ${
                  activeTab === 'signup'
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {activeTab === 'signup' && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Amanda Rocha"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-muted-foreground">
                      Company Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Acme Inc."
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-medium text-muted-foreground">
                  Work Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="amanda@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground">
                  Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
                />
              </div>

              {selectedPlan && activeTab === 'signup' && (
                <div className="rounded-xl bg-highlight/30 p-3 text-xs text-highlight-foreground border border-highlight/50">
                  Selected Plan: <span className="font-semibold">{selectedPlan}</span>
                </div>
              )}

              <button
                type="submit"
                className="mt-2 w-full rounded-full bg-brand py-3 text-sm font-semibold text-brand-foreground hover:brightness-110 transition cursor-pointer shadow-md"
              >
                {activeTab === 'signin' ? 'Sign In' : 'Start 14-Day Free Trial'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
