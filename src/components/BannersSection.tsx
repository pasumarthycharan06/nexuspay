import React from 'react';
import { FadeIn } from './FadeIn';

export const BannersSection: React.FC = () => {
  return (
    <section className="mx-auto max-w-6xl px-6 py-12">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Banner 1 */}
        <FadeIn delay={100}>
          <div className="relative overflow-hidden rounded-3xl bg-brand p-8 text-brand-foreground min-h-[380px] flex flex-col justify-between">
            {/* Animated spinning rings background */}
            <div
              className="absolute -right-20 -top-20 h-[380px] w-[380px] rounded-full border-[3px] border-white/20 pointer-events-none"
              style={{ animation: 'zspin 40s linear infinite' }}
            >
              <div className="absolute inset-8 rounded-full border border-white/10" />
              <div className="absolute inset-16 rounded-full border border-white/10" />
            </div>

            <div className="relative z-10">
              <span className="inline-block rounded-full bg-white/10 px-3 py-1 text-xs text-white">
                Visibility
              </span>
              <h3 className="mt-4 text-2xl font-semibold tracking-tight leading-snug sm:text-3xl text-white">
                Manage your business effortlessly with our platform.
              </h3>
            </div>

            <p className="relative z-10 mt-6 text-sm text-white/80 max-w-sm">
              NexusPay provides real-time visibility into your team's spend, attendance, and global payroll.
            </p>
          </div>
        </FadeIn>

        {/* Banner 2 */}
        <FadeIn delay={220}>
          <div className="relative overflow-hidden rounded-3xl bg-brand p-8 text-brand-foreground min-h-[380px] flex flex-col justify-between">
            {/* Striped pattern overlay */}
            <div
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(45deg, transparent 0 30px, var(--highlight) 30px 34px, transparent 34px 80px)',
              }}
            />

            <div className="relative z-10">
              <span className="inline-block rounded-full bg-highlight px-3 py-1 text-xs font-semibold text-highlight-foreground">
                Efficiency
              </span>
              <h3 className="mt-4 text-2xl font-semibold tracking-tight leading-snug sm:text-3xl text-white">
                All your HR tools in one unified dashboard
              </h3>
            </div>

            <p className="relative z-10 mt-6 text-sm text-white/80 max-w-sm">
              No more context switching between scattered spreadsheets, legacy tools, and manual emails.
            </p>
          </div>
        </FadeIn>
      </div>
    </section>
  );
};
