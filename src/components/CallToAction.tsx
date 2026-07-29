import React from 'react';
import { FadeIn } from './FadeIn';
import { AuthMode } from '../types';

interface CallToActionProps {
  onOpenAuth: (mode: AuthMode) => void;
}

export const CallToAction: React.FC<CallToActionProps> = ({ onOpenAuth }) => {
  return (
    <section className="relative bg-brand text-brand-foreground">
      <div className="mx-auto max-w-6xl px-6 pt-20 pb-10">
        {/* Yellow Highlight Banner */}
        <FadeIn y={30}>
          <div className="relative overflow-hidden rounded-3xl bg-highlight px-8 py-16 text-center text-highlight-foreground shadow-2xl">
            {/* Grid Pattern overlay */}
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.15]"
              style={{
                backgroundImage:
                  'linear-gradient(to right, black 1px, transparent 1px), linear-gradient(to bottom, black 1px, transparent 1px)',
                backgroundSize: '56px 56px',
              }}
            />

            <div className="relative z-10">
              <h3 className="mx-auto max-w-xl text-3xl font-semibold tracking-tight sm:text-4xl text-highlight-foreground">
                Revamp your HR workflows<br />
                with NexusPay Software!
              </h3>

              <button
                id="btn-cta-trial"
                onClick={() => onOpenAuth('signup')}
                className="mt-8 inline-flex items-center justify-center rounded-full bg-brand px-6 py-3 text-sm font-semibold text-brand-foreground transition hover:-translate-y-0.5 hover:brightness-110 shadow-lg cursor-pointer"
              >
                Start a Free Trial
              </button>

              <p className="mt-3 text-xs opacity-80">
                It only takes 2 minutes to complete.
              </p>
            </div>
          </div>
        </FadeIn>

        {/* Footer */}
        <div className="mt-14 flex flex-col items-center gap-4">
          <div className="flex items-center gap-2 text-lg font-semibold text-white">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-highlight text-highlight-foreground font-bold">
              N
            </span>
            <span>NexusPay</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-7 text-sm text-white/80">
            <a href="#capabilities" className="hover:text-white transition">Product</a>
            <a href="#pricing" className="hover:text-white transition">Pricing</a>
            <a href="#features" className="hover:text-white transition">Integration</a>
            <a href="#testimonials" className="hover:text-white transition">Resources</a>
          </div>

          <div className="mt-6 w-full border-t border-white/15 pt-6 text-center text-xs text-white/60">
            © {new Date().getFullYear()} NexusPay · Payroll · HR · Compliance
          </div>
        </div>
      </div>
    </section>
  );
};
