import React, { useState } from 'react';
import { FadeIn } from './FadeIn';
import { PricingPlan, AuthMode } from '../types';

interface PricingSectionProps {
  onSelectPlan: (planName: string, mode: AuthMode) => void;
}

const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'starter',
    name: 'Starter',
    tagline: 'For small teams getting started',
    monthly: 29,
    yearly: 24,
    features: [
      'Up to 15 employees',
      'Automated payroll runs',
      'Basic leave & attendance',
      'Email support',
    ],
  },
  {
    id: 'business',
    name: 'Business',
    tagline: 'Most popular for growing companies',
    monthly: 79,
    yearly: 65,
    highlighted: true,
    features: [
      'Up to 200 employees',
      'Contractor payments (global)',
      'Performance & benefits',
      'Priority chat support',
      'Advanced compliance filings',
    ],
  },
  {
    id: 'premier',
    name: 'Premier',
    tagline: 'Enterprise-grade with dedicated ops',
    monthly: 149,
    yearly: 125,
    features: [
      'Unlimited employees',
      'Multi-entity & multi-currency',
      'SSO, API & audit logs',
      'Dedicated success manager',
    ],
  },
];

export const PricingSection: React.FC<PricingSectionProps> = ({ onSelectPlan }) => {
  const [isYearly, setIsYearly] = useState(false);

  return (
    <section id="pricing" className="relative overflow-hidden bg-brand text-brand-foreground py-24">
      {/* Grid pattern background */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage:
            'linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)',
          backgroundSize: '56px 56px',
        }}
      />

      <div className="relative mx-auto max-w-6xl px-6 text-center">
        <FadeIn>
          <span className="inline-block rounded-full bg-white/10 px-4 py-1 text-xs text-white">
            Pricings
          </span>
        </FadeIn>

        <FadeIn delay={120}>
          <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl text-white">
            Affordable HR services,<br />
            predictable pricing
          </h2>
        </FadeIn>

        <FadeIn delay={220}>
          <p className="mx-auto mt-4 max-w-2xl text-sm text-white/70 leading-relaxed">
            Over 27,000 companies have enlisted 1.5 million candidates through NexusPay. Streamline your entire HR process, from discovering top talent to overseeing management.
          </p>
        </FadeIn>

        <FadeIn delay={320}>
          <div className="mt-10">
            {/* Toggle */}
            <div className="mx-auto inline-flex items-center gap-1 rounded-full bg-white/10 p-1 text-xs">
              <button
                onClick={() => setIsYearly(false)}
                className={`rounded-full px-4 py-2 transition cursor-pointer ${
                  !isYearly
                    ? 'bg-highlight text-highlight-foreground font-semibold'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setIsYearly(true)}
                className={`rounded-full px-4 py-2 transition cursor-pointer ${
                  isYearly
                    ? 'bg-highlight text-highlight-foreground font-semibold'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                Yearly{' '}
                <span className="ml-1 rounded-full bg-emerald-500/90 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                  -17%
                </span>
              </button>
            </div>

            {/* Plans Grid */}
            <div className="mt-10 grid grid-cols-1 gap-6 text-left md:grid-cols-3">
              {PRICING_PLANS.map((plan) => {
                const price = isYearly ? plan.yearly : plan.monthly;
                return (
                  <div
                    key={plan.id}
                    className={`relative rounded-3xl p-7 transition hover:-translate-y-1 flex flex-col justify-between ${
                      plan.highlighted
                        ? 'bg-white text-foreground shadow-2xl ring-2 ring-highlight'
                        : 'bg-white/5 text-brand-foreground ring-1 ring-white/15'
                    }`}
                  >
                    <div>
                      {plan.highlighted && (
                        <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-highlight px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-highlight-foreground shadow-sm">
                          Most popular
                        </span>
                      )}

                      <div className="text-lg font-semibold">{plan.name}</div>
                      <div
                        className={`mt-1 text-xs ${
                          plan.highlighted ? 'text-muted-foreground' : 'text-white/60'
                        }`}
                      >
                        {plan.tagline}
                      </div>

                      <div className="mt-6 flex items-baseline gap-1">
                        <span className="text-4xl font-semibold">${price}</span>
                        <span
                          className={`text-xs ${
                            plan.highlighted ? 'text-muted-foreground' : 'text-white/60'
                          }`}
                        >
                          /mo
                        </span>
                      </div>

                      <div
                        className={`text-[11px] mt-1 ${
                          plan.highlighted ? 'text-muted-foreground' : 'text-white/50'
                        }`}
                      >
                        {isYearly ? 'billed yearly' : 'billed monthly'}
                      </div>

                      <ul className="mt-6 space-y-2.5 text-sm">
                        {plan.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2">
                            <span
                              className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full text-[9px] font-bold ${
                                plan.highlighted
                                  ? 'bg-brand text-brand-foreground'
                                  : 'bg-highlight text-highlight-foreground'
                              }`}
                            >
                              ✓
                            </span>
                            <span className={plan.highlighted ? 'text-zinc-700' : 'text-white/90'}>
                              {feat}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      onClick={() => onSelectPlan(plan.name, 'signup')}
                      className={`mt-8 flex w-full items-center justify-center rounded-full px-4 py-3 text-sm font-semibold transition cursor-pointer ${
                        plan.highlighted
                          ? 'bg-brand text-brand-foreground hover:brightness-110 shadow-md'
                          : 'bg-highlight text-highlight-foreground hover:brightness-95'
                      }`}
                    >
                      Choose {plan.name}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
};
