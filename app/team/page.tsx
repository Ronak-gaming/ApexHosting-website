import type { Metadata } from 'next';
import Link from 'next/link';
import { Crown, Shield, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Navbar } from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'Our Team — Leadership & Support',
  description:
    'Meet the verified founders and administrators behind Apex Host (apexhost.co.in) — India’s high-performance, ultra-low ping Minecraft server hosting.',
  alternates: {
    canonical: 'https://www.apexhost.co.in/team',
  },
};

export default function TeamPage() {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -top-40 left-1/2 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-[130px]" />
        <div className="absolute top-1/3 right-0 h-[400px] w-[400px] rounded-full bg-cyan-500/10 blur-[120px]" />
      </div>

      <Navbar />

      <main className="mx-auto max-w-5xl px-4 pb-24 pt-12 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs text-slate-400">
          <Link href="/" className="inline-flex items-center gap-1 transition-colors hover:text-emerald-400">
            <ArrowLeft className="h-3.5 w-3.5" />
            Home
          </Link>
          <span>/</span>
          <span className="text-slate-200">Our Team</span>
        </nav>

        {/* Header */}
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            India HQ • Leadership &amp; Support
          </span>

          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Meet Our{' '}
            <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
              Team
            </span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-400 sm:text-base">
            The verified founders and administrators operating Apex Host nodes and helping customers 24/7.
          </p>
        </div>

        {/* Founders Section (2) */}
        <section className="mt-14">
          <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-emerald-400" />
              <h2 className="text-lg font-bold text-white">Founders</h2>
            </div>
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-emerald-300">
              2
            </span>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Founder 1: Ronak */}
            <article className="glass-card glass-card-hover rounded-2xl border border-emerald-500/30 p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="relative h-14 w-14 shrink-0">
                    <img
                      src="/team/ronak.png"
                      alt="Ronak"
                      width={56}
                      height={56}
                      className="h-14 w-14 rounded-full border-2 border-emerald-400/70 object-cover"
                    />
                    <span
                      title="Online"
                      className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-[#06080D] bg-emerald-400"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold text-white">Ronak</h3>
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    </div>
                    <p className="font-mono text-xs text-emerald-300">Founder &amp; King of the Server</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Online
                </span>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-slate-300">
                Founder &amp; CEO of Apex Host. Building high-performance Minecraft infrastructure in India with Intel® Core™ i7 nodes, enterprise DDoS protection, and instant INR/UPI billing.
              </p>
            </article>

            {/* Founder 2: Not_ArnavYT */}
            <article className="glass-card glass-card-hover rounded-2xl border border-cyan-500/30 p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="relative h-14 w-14 shrink-0">
                    <img
                      src="/team/arnav.png"
                      alt="Not_ArnavYT"
                      width={56}
                      height={56}
                      className="h-14 w-14 rounded-full border-2 border-cyan-400/70 object-cover"
                    />
                    <span
                      title="Online"
                      className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-[#06080D] bg-emerald-400"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold text-white">Not_ArnavYT</h3>
                      <CheckCircle2 className="h-4 w-4 text-cyan-400" />
                    </div>
                    <p className="font-mono text-xs text-cyan-300">Advisor</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Online
                </span>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-slate-300">
                Strategic Advisor focused on community growth, server optimization, and ensuring every Apex Host player gets ultra-low ping and reliable 24/7 support.
              </p>
            </article>
          </div>
        </section>

        {/* Discord Administrator Section (1) */}
        <section className="mt-12">
          <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-cyan-400" />
              <h2 className="text-lg font-bold text-white">Discord Administrator</h2>
            </div>
            <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-cyan-300">
              1
            </span>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <article className="glass-card glass-card-hover rounded-2xl border border-white/15 p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="relative h-14 w-14 shrink-0">
                    <img
                      src="/team/ansh.png"
                      alt="Ansh"
                      width={56}
                      height={56}
                      className="h-14 w-14 rounded-full border-2 border-blue-400/70 object-cover"
                    />
                    <span
                      title="Online"
                      className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-[#06080D] bg-emerald-400"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold text-white">Ansh</h3>
                      <CheckCircle2 className="h-4 w-4 text-blue-400" />
                    </div>
                    <p className="font-mono text-xs text-blue-300">Discord Administrator</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Online
                </span>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-slate-300">
                Discord Administrator managing Discord ticket support, plugin &amp; GeyserMC setups, and day-to-day community operations.
              </p>
            </article>
          </div>
        </section>
      </main>
    </>
  );
}
