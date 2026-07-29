import React from 'react';
import { FadeIn } from './FadeIn';
import { NavBar } from './NavBar';
import { TimeOffWidget, ClockInWidget, PayrollWidget } from './Widgets';
import { AuthMode } from '../types';

interface HeroSectionProps {
  onOpenAuth: (mode: AuthMode) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenAuth }) => {
  return (
    <section className="relative overflow-hidden bg-brand text-brand-foreground rounded-b-[2.5rem]">
      <NavBar onOpenAuth={onOpenAuth} />

      {/* Grid background pattern */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage:
            'linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <div className="relative z-10 mx-auto max-w-6xl px-6 pt-10 pb-16 text-center">
        <FadeIn>
          <span className="inline-block rounded-full bg-white/10 px-4 py-1 text-xs tracking-wide">
            Trusted by 100+ companies
          </span>
        </FadeIn>

        <FadeIn delay={120}>
          <h1 className="mx-auto mt-6 max-w-4xl text-5xl font-semibold tracking-tight sm:text-7xl text-white leading-tight">
            Startup payroll and compliance simplified
          </h1>
        </FadeIn>

        <FadeIn delay={240}>
          <p className="mx-auto mt-6 max-w-2xl text-base text-white/90 leading-relaxed font-normal">
            Increase savings, automate busy-work, and make better decisions by managing payroll, HR, IT & spend in one place.
          </p>
        </FadeIn>

        <FadeIn delay={360}>
          <div className="mt-8">
            <button
              id="btn-hero-get-started"
              onClick={() => onOpenAuth('signup')}
              className="inline-flex items-center justify-center rounded-full bg-highlight px-8 py-4 text-sm font-semibold text-highlight-foreground shadow-lg hover:brightness-95 hover:-translate-y-0.5 transition cursor-pointer"
            >
              Start a Free Trial
            </button>
          </div>
        </FadeIn>
      </div>

      {/* Hero Floating Widgets Banner Grid */}
      <div className="relative z-20 mx-auto max-w-6xl px-6 pb-16">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <FadeIn delay={500} y={40}>
            <TimeOffWidget />
          </FadeIn>
          <FadeIn delay={620} y={40}>
            <ClockInWidget />
          </FadeIn>
          <FadeIn delay={740} y={40}>
            <PayrollWidget />
          </FadeIn>
        </div>
      </div>
    </section>
  );
};
