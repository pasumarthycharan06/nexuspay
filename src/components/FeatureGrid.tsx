import React from 'react';
import { FadeIn } from './FadeIn';

export const FeatureGrid: React.FC = () => {
  return (
    <section id="features" className="mx-auto max-w-6xl px-6 py-20">
      <div className="text-center">
        <FadeIn>
          <span className="inline-block rounded-full border border-border bg-card px-4 py-1 text-xs text-muted-foreground font-medium">
            Features
          </span>
        </FadeIn>

        <FadeIn delay={120}>
          <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
            Built for fast-growing modern teams
          </h2>
        </FadeIn>

        <FadeIn delay={220}>
          <p className="mx-auto mt-4 max-w-xl text-sm text-muted-foreground leading-relaxed">
            Everything you need to automate workforce management and compliance from day one.
          </p>
        </FadeIn>
      </div>

      <div className="mt-16 grid grid-cols-1 gap-10 md:grid-cols-3">
        {/* Row 1: Payroll & Tax */}
        <FadeIn delay={100}>
          <div className="flex items-start gap-5">
            <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-secondary border border-border">
              {/* Bars Graphic */}
              <div className="flex h-10 items-end gap-1">
                <div className="w-2 rounded bg-destructive" style={{ height: '60%' }} />
                <div className="w-2 rounded bg-emerald-500" style={{ height: '100%' }} />
                <div className="w-2 rounded bg-highlight" style={{ height: '80%' }} />
              </div>
            </div>
            <div>
              <h4 className="text-lg font-semibold">Payroll & Tax</h4>
              <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                Run accurate payroll in minutes with automatic local and international tax withholding.
              </p>
            </div>
          </div>
        </FadeIn>

        {/* Row 2: Time and Attendance */}
        <FadeIn delay={200}>
          <div className="flex items-start gap-5">
            <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-secondary border border-border">
              {/* Chart Graphic */}
              <div className="flex h-10 items-end gap-1">
                <div className="w-2 rounded bg-destructive" style={{ height: '50%' }} />
                <div className="w-2 rounded bg-brand" style={{ height: '90%' }} />
                <div className="w-2 rounded bg-emerald-500" style={{ height: '70%' }} />
                <div className="w-2 rounded bg-highlight" style={{ height: '100%' }} />
              </div>
            </div>
            <div>
              <h4 className="text-lg font-semibold">Time and Attendance</h4>
              <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                Streamline tracking & approval processes with ease, ensuring accuracy and efficiency across the board.
              </p>
            </div>
          </div>
        </FadeIn>

        {/* Row 3: Global Contractors */}
        <FadeIn delay={300}>
          <div className="flex items-start gap-5">
            <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-secondary border border-border">
              {/* Tiles Graphic */}
              <div className="grid grid-cols-3 gap-1">
                <span className="h-3 w-3 rounded-sm bg-destructive" />
                <span className="h-3 w-3 rounded-sm bg-highlight" />
                <span className="h-3 w-3 rounded-sm bg-emerald-500" />
                <span className="h-3 w-3 rounded-sm bg-highlight" />
                <span className="h-3 w-3 rounded-sm bg-brand" />
                <span className="h-3 w-3 rounded-sm bg-destructive" />
              </div>
            </div>
            <div>
              <h4 className="text-lg font-semibold">Global Contractors</h4>
              <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                Simplify the process of paying contractors across the globe, ensuring timely and secure transactions.
              </p>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
};
