'use client';

import { useState } from 'react';
import { X, Copy, Check, ExternalLink, ShieldCheck, Zap } from 'lucide-react';
import type { MinecraftPlan } from '@/lib/plans';

interface DiscordOrderModalProps {
  plan: MinecraftPlan | null;
  onClose: () => void;
}

export function DiscordOrderModal({ plan, onClose }: DiscordOrderModalProps) {
  const [copied, setCopied] = useState(false);

  if (!plan) return null;

  const planSummary = `Apex Host Order Request\nPlan: ${plan.name} (${plan.priceLabel})\nRAM: ${plan.ram}\nCPU: ${plan.cpu}\nStorage: ${plan.storage}\nProtection: ${plan.ddos}\nPayment: INR / UPI`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(planSummary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-modal-title"
    >
      <div className="glass-card relative w-full max-w-lg rounded-2xl border border-emerald-500/30 p-6 shadow-emerald-glow">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close order modal"
          className="absolute right-4 top-4 rounded-lg border border-white/10 p-1.5 text-slate-400 transition-colors hover:border-white/20 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
          <Zap className="h-3.5 w-3.5" />
          Instant INR / UPI Activation
        </div>

        <h3 id="order-modal-title" className="text-xl font-bold text-white">
          Deploy {plan.name} via Discord
        </h3>
        <p className="mt-1.5 text-sm text-slate-400">
          Copy your plan details below and open a ticket in our Discord server. Pay instantly via{' '}
          <span className="font-semibold text-slate-200">GPay, PhonePe, Paytm, or any UPI app</span>.
        </p>

        {/* Plan Summary Box */}
        <div className="mt-5 rounded-xl border border-white/10 bg-[#06080D]/90 p-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <p className="text-sm font-bold text-white">{plan.name}</p>
              <p className="font-mono text-xs text-slate-400">
                {plan.ram} • {plan.cpu}
              </p>
            </div>
            <span className="font-mono text-lg font-bold text-emerald-400">{plan.priceLabel}</span>
          </div>
          <ul className="mt-3 space-y-1.5 font-mono text-xs text-slate-300">
            {plan.features.map((feature) => (
              <li key={feature} className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/15 bg-slate-900/80 px-4 py-3 text-sm font-semibold text-slate-200 transition-colors hover:border-emerald-500/40 hover:text-white"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-400" />
                <span>Copied Plan Details</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 text-slate-400" />
                <span>Copy Plan Details</span>
              </>
            )}
          </button>

          <a
            href="https://discord.gg/apexhost"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-4 py-3 text-sm font-bold text-slate-950 shadow-emerald-glow transition-all hover:brightness-110"
          >
            <span>Join Discord &amp; Open Ticket</span>
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
