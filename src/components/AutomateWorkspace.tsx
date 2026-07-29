import React from 'react';
import { FadeIn } from './FadeIn';
import { EmployeeCard, EmployeeListWidget, PayBreakdownItem } from './Widgets';

export const AutomateWorkspace: React.FC = () => {
  return (
    <section id="capabilities" className="mx-auto max-w-6xl px-6 py-24">
      <div className="text-center">
        <FadeIn>
          <span className="inline-block rounded-full border border-border bg-card px-4 py-1 text-xs text-muted-foreground font-medium">
            Capabilities
          </span>
        </FadeIn>

        <FadeIn delay={120}>
          <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
            Automate your workspace
          </h2>
        </FadeIn>

        <FadeIn delay={220}>
          <p className="mx-auto mt-4 max-w-xl text-sm text-muted-foreground leading-relaxed">
            Effortlessly streamline operations, enhance communication, and boost productivity across your entire team.
          </p>
        </FadeIn>
      </div>

      <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Card 01 */}
        <FadeIn delay={100}>
          <div className="h-full rounded-3xl bg-secondary p-6 transition hover:-translate-y-1 hover:shadow-xl flex flex-col justify-between">
            <div>
              <div className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-xs font-semibold">
                01
              </div>
              <h3 className="mt-4 text-xl font-semibold">Simplify HR Tasks</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Effortlessly streamline daily HR operations, saving valuable time and reducing errors.
              </p>
            </div>
            <div className="mt-6">
              <EmployeeCard />
            </div>
          </div>
        </FadeIn>

        {/* Card 02 */}
        <FadeIn delay={220}>
          <div className="h-full rounded-3xl bg-secondary p-6 transition hover:-translate-y-1 hover:shadow-xl flex flex-col justify-between">
            <div>
              <div className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-xs font-semibold">
                02
              </div>
              <h3 className="mt-4 text-xl font-semibold">Manage Payroll</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Automate tax filings, benefits administration, and direct deposits seamlessly.
              </p>
            </div>
            <div className="mt-6">
              <EmployeeListWidget />
            </div>
          </div>
        </FadeIn>

        {/* Card 03 */}
        <FadeIn delay={340}>
          <div className="h-full rounded-3xl bg-secondary p-6 transition hover:-translate-y-1 hover:shadow-xl flex flex-col justify-between">
            <div>
              <div className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-xs font-semibold">
                03
              </div>
              <h3 className="mt-4 text-xl font-semibold">Manage Expenses</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Track, approve, and reimburse employee expenses in real time.
              </p>
            </div>
            <div className="mt-6 rounded-2xl bg-card p-5 shadow-sm border border-border">
              <ul className="space-y-4">
                <PayBreakdownItem
                  color="bg-brand"
                  label="Salary"
                  amt="$12,400"
                  w="w-3/5"
                />
                <PayBreakdownItem
                  color="bg-emerald-500"
                  label="Bonus"
                  amt="$3,200"
                  w="w-2/5"
                />
                <PayBreakdownItem
                  color="bg-highlight"
                  label="Benefits"
                  amt="$2,400"
                  w="w-1/4"
                />
              </ul>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
};
