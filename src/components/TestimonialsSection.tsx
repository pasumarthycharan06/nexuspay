import React from 'react';
import { FadeIn } from './FadeIn';
import { Testimonial } from '../types';

const TESTIMONIALS: Testimonial[] = [
  {
    quote: "By using NexusPay, we're now attracting a new generation of candidates and building a richer and more robust workforce.",
    name: 'Norma Benson',
    site: 'www.finoptis.com',
  },
  {
    quote: "Through our utilization of NexusPay, we're actively drawing in a fresh wave of talent, fortifying our workforce with diversity.",
    name: 'Marva Fields',
    site: 'www.inovara.com',
  },
  {
    quote: 'NexusPay has empowered us to connect with a dynamic array of candidates, cultivating a stronger and more vibrant workforce.',
    name: 'Connie Garcia',
    site: 'www.interactic.com',
  },
];

export const TestimonialsSection: React.FC = () => {
  return (
    <section id="testimonials" className="mx-auto max-w-6xl px-6 py-24">
      <div className="text-center">
        <FadeIn>
          <span className="inline-block rounded-full border border-border bg-card px-4 py-1 text-xs text-muted-foreground font-medium">
            Testimony
          </span>
        </FadeIn>

        <FadeIn delay={120}>
          <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
            Users love us
          </h2>
        </FadeIn>

        <FadeIn delay={220}>
          <p className="mx-auto mt-4 max-w-xl text-sm text-muted-foreground leading-relaxed">
            Revolutionize your HR operations with our comprehensive software application, designed to streamline tasks and enhance efficiency.
          </p>
        </FadeIn>
      </div>

      <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
        {TESTIMONIALS.map((t, idx) => (
          <FadeIn key={t.name} delay={100 + idx * 120}>
            <div className="h-full rounded-2xl bg-secondary p-6 transition hover:-translate-y-1 hover:shadow-lg flex flex-col justify-between border border-border">
              <div>
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-brand to-highlight" />
                <p className="mt-4 text-sm text-foreground leading-relaxed">
                  "{t.quote}"
                </p>
              </div>

              <div className="mt-6">
                <div className="text-sm font-semibold">{t.name}</div>
                <div className="text-xs text-brand font-medium">{t.site}</div>
              </div>
            </div>
          </FadeIn>
        ))}
      </div>
    </section>
  );
};
