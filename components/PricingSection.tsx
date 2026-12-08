'use client';

import { useState } from 'react';
import { Check, Sparkles, Wallet } from 'lucide-react';
import { MINECRAFT_PLANS, type MinecraftPlan } from '@/lib/plans';
import { DiscordOrderModal } from './DiscordOrderModal';

export function PricingSection() {
  const [selectedPlan, setSelectedPlan] = useState<MinecraftPlan | null>(null);

  return (
    <section id="plans" className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-300">
          Minecraft Server Hosting
        </span>
        <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Transparent INR Pricing.{' '}
          <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
            Zero Hidden Fees.
          </span>
        </h2>
        <p className="mt-3 text-base text-slate-400">
          All plans include Java &amp; Bedrock support, NVMe SSD storage, and Always-On DDoS protection.
        </p>
      </div>

      {/* UPI / INR Payment Banner */}
      <div className="mx-auto mt-8 flex max-w-3xl items-center justify-center gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/5 px-4 py-3 text-center text-sm text-emerald-200">
        <Wallet className="h-4 w-4 shrink-0 text-emerald-400" />
        <span>
          Pay easily via <strong>UPI, GPay, PhonePe, or Paytm</strong> through our Discord Ticket System.
        </span>
      </div>

      {/* 5 Pricing Cards */}
      <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {MINECRAFT_PLANS.map((plan) => (
          <article
            key={plan.id}
            className={`relative flex flex-col justify-between rounded-2xl p-6 transition-all duration-300 ${
              plan.highlighted
                ? 'glass-card border-emerald-500/60 bg-slate-950/80 shadow-emerald-glow ring-1 ring-emerald-500/30'
                : 'glass-card glass-card-hover'
            }`}
          >
            {plan.badge && (
              <div className="absolute -top-3 left-6">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                    plan.highlighted
                      ? 'bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950'
                      : 'border border-cyan-500/40 bg-[#090B10] text-cyan-300'
                  }`}
                >
                  {plan.highlighted && <Sparkles className="h-3 w-3" />}
                  {plan.badge}
                </span>
              </div>
            )}

            <div>
              <h3 className="text-lg font-bold text-white">{plan.name}</h3>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="font-mono text-3xl font-extrabold text-white">
                  {plan.id === 'custom' ? '₹799+' : `₹${plan.priceInr}`}
                </span>
                <span className="font-mono text-xs text-slate-400">/mo</span>
              </div>

              <div className="mt-4 rounded-lg border border-white/10 bg-[#06080D]/80 px-3 py-2 font-mono text-xs text-emerald-300">
                {plan.ram} • {plan.cpu}
              </div>

              <ul className="mt-5 space-y-2.5 text-sm text-slate-300">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <span className="text-xs leading-relaxed">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => setSelectedPlan(plan)}
              className={`mt-6 w-full rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
                plan.highlighted
                  ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 shadow-emerald-glow hover:brightness-110'
                  : 'border border-white/15 bg-slate-900/70 text-white hover:border-emerald-500/50 hover:bg-emerald-500/10'
              }`}
            >
              {plan.ctaLabel}
            </button>
          </article>
        ))}
      </div>

      <DiscordOrderModal plan={selectedPlan} onClose={() => setSelectedPlan(null)} />
    </section>
  );
}
